import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, CheckCircle2, AlertCircle, User, IdCard, ArrowRight, ArrowLeft, Loader2, Calendar, Phone, Lock, Eye, EyeOff, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

enum Step {
  FRONT_ID,
  BACK_ID,
  SELFIE,
  PROCESSING,
  CONFIRMATION,
  PHONE_INPUT,
  PASSWORD_DISPLAY
}

interface IDData {
  fullName: string;
  nationalId: string;
  address: string;
  job: string;
  religion?: string;
  maritalStatus?: string;
  expiryDate?: string;
  issuingOffice?: string;
  birthDate?: string;
  gender?: string;
}

export default function Register({ onBack, onComplete }: { onBack: () => void; onComplete: (nationalId: string) => void }) {
  const [step, setStep] = useState<Step>(Step.FRONT_ID);
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<IDData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isValidated, setIsValidated] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');

  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setIsProcessing(true);
      setError(null);
      setIsValidated(false);

      try {
        const isValid = await validateImage(imageSrc, step);
        if (isValid) {
          if (step === Step.FRONT_ID) setFrontImage(imageSrc);
          if (step === Step.BACK_ID) setBackImage(imageSrc);
          if (step === Step.SELFIE) setSelfieImage(imageSrc);
          setIsValidated(true);
        } else {
          const errorMsg = step === Step.FRONT_ID 
            ? "الصورة ليست لوجه بطاقة رقم قومي مصرية صحيحة. يرجى المحاولة مرة أخرى."
            : step === Step.BACK_ID 
            ? "الصورة ليست لظهر بطاقة رقم قومي مصرية صحيحة. يرجى المحاولة مرة أخرى."
            : "الصورة ليست لوجه إنسان واضح. يرجى المحاولة مرة أخرى.";
          setError(errorMsg);
        }
      } catch (err) {
        setError("حدث خطأ أثناء التحقق من الصورة. يرجى المحاولة مرة أخرى.");
      } finally {
        setIsProcessing(false);
      }
    }
  }, [step, webcamRef]);

  const validateImage = async (image: string, currentStep: Step): Promise<boolean> => {
    const model = "gemini-3-flash-preview";
    let prompt = "";
    
    if (currentStep === Step.FRONT_ID) {
      prompt = "Is this image a clear view of the FRONT side of an Egyptian National ID card? Answer only with 'true' or 'false'.";
    } else if (currentStep === Step.BACK_ID) {
      prompt = "Is this image a clear view of the BACK side of an Egyptian National ID card? Answer only with 'true' or 'false'.";
    } else if (currentStep === Step.SELFIE) {
      prompt = "Is this image a clear and direct photo of a human face? Answer only with 'true' or 'false'.";
    }

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: image.split(',')[1] } },
          { text: prompt }
        ]
      }
    });

    return response.text?.toLowerCase().includes("true") || false;
  };

  const nextStep = () => {
    if (step === Step.FRONT_ID && frontImage) {
      setStep(Step.BACK_ID);
      setIsValidated(false);
    }
    else if (step === Step.BACK_ID && backImage) {
      setStep(Step.SELFIE);
      setIsValidated(false);
    }
    else if (step === Step.SELFIE && selfieImage) processWithAI();
  };

  const processWithAI = async () => {
    setStep(Step.PROCESSING);
    setIsProcessing(true);
    setError(null);

    try {
      const model = "gemini-3-flash-preview";
      
      const prompt = `
        Extract all relevant information from these Egyptian National ID images in Arabic.
        Return JSON format.
      `;

      const frontPart = { inlineData: { mimeType: "image/jpeg", data: frontImage!.split(',')[1] } };
      const backPart = { inlineData: { mimeType: "image/jpeg", data: backImage!.split(',')[1] } };

      const response = await ai.models.generateContent({
        model,
        contents: { parts: [frontPart, backPart, { text: prompt }] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fullName: { type: Type.STRING },
              nationalId: { type: Type.STRING },
              address: { type: Type.STRING },
              job: { type: Type.STRING },
              religion: { type: Type.STRING },
              maritalStatus: { type: Type.STRING },
              expiryDate: { type: Type.STRING },
              issuingOffice: { type: Type.STRING },
              birthDate: { type: Type.STRING },
              gender: { type: Type.STRING },
            },
            required: ["fullName", "nationalId", "address", "job"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      setExtractedData(data);
      setStep(Step.CONFIRMATION);
    } catch (err) {
      setError("فشل استخراج البيانات. يرجى التأكد من وضوح الصور وإعادة المحاولة.");
      setStep(Step.SELFIE);
    } finally {
      setIsProcessing(false);
    }
  };

  const saveToDatabase = async () => {
    // Generate 6-digit password
    const password = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedPassword(password);
    setStep(Step.PHONE_INPUT);
  };

  const finalizeRegistration = async () => {
    if (!phoneNumber || phoneNumber.length < 11) {
      setError("يرجى إدخال رقم موبايل صحيح مكون من 11 رقم");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...extractedData,
          frontImage,
          backImage,
          selfieImage,
          phoneNumber,
          password: generatedPassword
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "فشل حفظ البيانات");
      }

      // Seed mock bookings for demo
      await fetch("/api/mock-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nationalId: extractedData?.nationalId }),
      });

      setStep(Step.PASSWORD_DISPLAY);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case Step.FRONT_ID:
      case Step.BACK_ID:
      case Step.SELFIE:
        const currentImage = step === Step.FRONT_ID ? frontImage : step === Step.BACK_ID ? backImage : selfieImage;
        const title = step === Step.FRONT_ID ? "صورة وجه البطاقة" : step === Step.BACK_ID ? "صورة ظهر البطاقة" : "صورة شخصية (سيلفي)";
        const description = step === Step.FRONT_ID ? "يرجى وضع وجه البطاقة أمام الكاميرا الخلفية بوضوح" : step === Step.BACK_ID ? "يرجى وضع ظهر البطاقة أمام الكاميرا الخلفية بوضوح" : "يرجى التقاط صورة واضحة لوجهك بالكاميرا الأمامية";
        const facingMode = step === Step.SELFIE ? "user" : "environment";

        return (
          <div className="space-y-6 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">{title}</h2>
              <p className="text-muted-foreground text-sm font-bold">{description}</p>
            </div>

            <div className="relative max-w-md mx-auto aspect-[4/3] bg-black rounded-lg overflow-hidden border-4 border-[#1a1d21] shadow-2xl">
              {!currentImage || isProcessing ? (
                <div className="relative w-full h-full">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ facingMode }}
                    mirrored={step === Step.SELFIE}
                    imageSmoothing={true}
                    forceScreenshotSourceSize={false}
                    disablePictureInPicture={true}
                    screenshotQuality={0.92}
                    onUserMedia={() => {}}
                    onUserMediaError={() => {}}
                  />
                  {isProcessing && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                        <span className="text-white font-black uppercase tracking-widest text-xs">Verifying...</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <img src={currentImage} className="w-full h-full object-cover" alt="Captured" />
              )}
              
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
                {(!currentImage || !isValidated) && !isProcessing && (
                  <button
                    onClick={capture}
                    className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-glow hover:scale-110 transition-all active:scale-95"
                  >
                    <div className="w-12 h-12 border-4 border-primary rounded-full" />
                  </button>
                )}
                {currentImage && isValidated && !isProcessing && (
                  <button
                    onClick={() => {
                      if (step === Step.FRONT_ID) setFrontImage(null);
                      if (step === Step.BACK_ID) setBackImage(null);
                      if (step === Step.SELFIE) setSelfieImage(null);
                      setIsValidated(false);
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-[#0b0e11] rounded font-black uppercase tracking-widest text-xs shadow-glow hover:bg-gray-200 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retake
                  </button>
                )}
              </div>
            </div>

            {currentImage && isValidated && !isProcessing && (
              <button
                onClick={nextStep}
                className="btn-hero w-full max-w-md flex items-center justify-center gap-2 py-4 text-lg uppercase tracking-widest"
              >
                Continue
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
          </div>
        );

      case Step.PROCESSING:
        return (
          <div className="py-20 text-center space-y-8">
            <div className="relative inline-block">
              <div className="w-24 h-24 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
              <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-primary animate-pulse" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">Analyzing Data...</h2>
              <p className="text-muted-foreground text-sm font-bold">AI is extracting your information with precision</p>
            </div>
          </div>
        );

      case Step.CONFIRMATION:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary/10 rounded mb-4">
                <CheckCircle2 className="w-8 h-8 text-secondary" />
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">Confirm Information</h2>
              <p className="text-muted-foreground text-sm font-bold">Please review the extracted data for accuracy</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 bg-[#1a1d21] p-8 rounded-lg border border-[#2a2e35] shadow-2xl">
              <div className="space-y-4">
                <DataField label="Full Name" value={extractedData?.fullName} />
                <DataField label="National ID" value={extractedData?.nationalId} />
                <DataField label="Birth Date" value={extractedData?.birthDate} />
                <DataField label="Gender" value={extractedData?.gender} />
              </div>
              <div className="space-y-4">
                <DataField label="Address" value={extractedData?.address} />
                <DataField label="Job" value={extractedData?.job} />
                <DataField label="Expiry Date" value={extractedData?.expiryDate} />
                <DataField label="Issuing Office" value={extractedData?.issuingOffice} />
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={() => {
                  setStep(Step.FRONT_ID);
                  setFrontImage(null);
                  setBackImage(null);
                  setSelfieImage(null);
                  setIsValidated(false);
                }}
                className="flex-1 px-8 py-4 rounded border border-[#2a2e35] text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white hover:bg-[#2a2e35] transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retake Photos
              </button>
              <button
                onClick={saveToDatabase}
                className="flex-[2] btn-hero flex items-center justify-center gap-2 py-4 uppercase tracking-widest"
              >
                <CheckCircle2 className="w-5 h-5" />
                Confirm & Continue
              </button>
            </div>
          </div>
        );

      case Step.PHONE_INPUT:
        return (
          <div className="space-y-8 max-w-md mx-auto">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded mb-4">
                <Phone className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">Add Mobile Number</h2>
              <p className="text-muted-foreground text-sm font-bold">Enter your mobile number for communication and security</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="tel"
                  placeholder="Mobile Number (e.g., 01012345678)"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  className="w-full pr-12 pl-4 py-4 bg-[#1a1d21] border border-[#2a2e35] rounded text-white focus:border-primary outline-none text-lg font-black tracking-widest"
                />
              </div>
              <button
                onClick={finalizeRegistration}
                disabled={isProcessing || phoneNumber.length < 11}
                className="w-full btn-hero flex items-center justify-center gap-2 py-4 uppercase tracking-widest disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowLeft className="w-5 h-5" />}
                Generate Password
              </button>
            </div>
          </div>
        );

      case Step.PASSWORD_DISPLAY:
        return (
          <div className="space-y-8 max-w-md mx-auto">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary/10 rounded mb-4">
                <Lock className="w-8 h-8 text-secondary" />
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">Account Created!</h2>
              <p className="text-muted-foreground text-sm font-bold">The system has generated a unique password for you</p>
            </div>

            <div className="bg-[#1a1d21] p-8 rounded-lg border-2 border-dashed border-primary/50 text-center space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Your Password</span>
                <div className="text-5xl font-black text-primary tracking-[0.4em] font-mono py-4">
                  {generatedPassword}
                </div>
              </div>
              
              <div className="p-4 bg-primary/5 rounded border border-primary/10 text-[10px] text-primary font-black uppercase tracking-wider flex items-start gap-3 text-left">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>IMPORTANT: Please save this number securely. You will need it every time you log in to your account.</p>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedPassword);
                  alert("Password copied to clipboard");
                }}
                className="flex items-center justify-center gap-2 w-full py-3 text-[10px] text-primary font-black uppercase tracking-widest hover:text-white transition-colors"
              >
                <Copy className="w-4 h-4" />
                Copy Password
              </button>
            </div>

            <button
              onClick={() => onComplete(extractedData!.nationalId)}
              className="w-full btn-hero flex items-center justify-center gap-2 py-4 uppercase tracking-widest"
            >
              Go to My Account
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e11] pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-12">
          <div className="flex justify-between mb-4">
            {[Step.FRONT_ID, Step.BACK_ID, Step.SELFIE, Step.CONFIRMATION, Step.PHONE_INPUT].map((s, i) => (
              <div
                key={s}
                className={`flex flex-col items-center gap-2 ${step >= s ? 'text-primary' : 'text-muted-foreground'}`}
              >
                <div className={`w-10 h-10 rounded flex items-center justify-center font-black border-2 ${step >= s ? 'bg-primary text-white border-primary shadow-glow' : 'bg-[#1a1d21] border-[#2a2e35]'}`}>
                  {step > s ? <CheckCircle2 className="w-6 h-6" /> : i + 1}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">
                  {s === Step.FRONT_ID ? 'Front' : s === Step.BACK_ID ? 'Back' : s === Step.SELFIE ? 'Selfie' : s === Step.CONFIRMATION ? 'Confirm' : 'Phone'}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-[#1a1d21] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${(step / (Object.keys(Step).length / 2 - 1)) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-destructive/10 text-destructive rounded border border-destructive/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            <p className="font-black uppercase tracking-wider text-xs">{error}</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DataField({ label, value, icon }: { label: string; value?: string; icon?: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black text-muted-foreground flex items-center gap-2 uppercase tracking-widest">
        {icon}
        {label}
      </label>
      <div className="text-sm font-black text-white bg-[#0b0e11] p-3 rounded border border-[#2a2e35] uppercase tracking-wider">
        {value || "---"}
      </div>
    </div>
  );
}

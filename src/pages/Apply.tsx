import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import { useForm as useReactHookForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import MagneticButton from '../components/shared/MagneticButton';
import { ZONES } from '../lib/constants';

const formSchema = z.object({
  // Step 1
  businessName: z.string().min(1, 'Business name is required'),
  founderName: z.string().min(1, 'Founder name is required'),
  whatsapp: z.string().min(10, 'Valid WhatsApp number required'),
  email: z.string().email('Invalid email address'),
  imageUrl: z.string().min(1, 'Please upload a photo'),
  address: z.string().min(1, 'Address is required'),
  socialLink: z.string().url('Must be a valid URL'),
  website: z.string().optional(),
  // Step 2
  zone: z.string().min(1, 'Zone is required'),
  area: z.string().min(1, 'Area is required'),
  pincode: z.string().min(6, 'Pincode must be 6 digits'),
  // Step 3
  category: z.string().min(1, 'Category is required'),
  subcategory: z.string().optional(),
  description: z.string().min(10, 'Please tell us a bit more (min 10 chars)'),
  nature: z.string().min(1, 'Please select business nature'),
  hasGst: z.enum(['yes', 'no']),
  gstNumber: z.string().optional(),
  ticketSize: z.string().min(1, 'Please select average ticket size'),
  // Step 4
  uniquePitch: z.string().min(10, 'Please describe what makes it unique'),
  wantToLead: z.enum(['yes', 'no']),
  leadReason: z.string().optional(),
  goals: z.string().optional(),
  canDedicateTime: z.enum(['yes', 'no']).optional(),
  // Step 5
  referralCode: z.string().optional(),
  // Step 6
  termsAccepted: z.boolean().refine((val) => val === true, 'You must accept the terms'),
});

type FormData = z.infer<typeof formSchema>;

const STEPS = [
  { id: 1, title: 'Founder & Brand Identity' },
  { id: 2, title: 'Geography' },
  { id: 3, title: 'Business Verification' },
  { id: 4, title: 'The Founders Pledge' },
  { id: 5, title: 'Referral Code' },
  { id: 6, title: 'Review & Pay' },
];

export default function Apply() {
  useDocumentTitle({ 
    title: 'Apply for Membership', 
    description: 'Apply to join Women Founder Circle and gain access to an exclusive network of women entrepreneurs in Bangalore and across India.',
    keywords: 'Apply, Membership, Women Founders Circle, Bangalore Women Entrepreneurs'
  });
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const rzpRef = useRef<any>(null);
  const pendingAppRef = useRef<{ applicationId: number | null; founderName: string; businessName: string } | null>(null);
  const navigatedRef = useRef(false);
  const [categoriesList, setCategoriesList] = useState<{name: string, subcategories: {id: number, name: string}[]}[]>([]);
  const [membershipPrice, setMembershipPrice] = useState(4500);

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => { setCategoriesList(data || []); })
      .catch(err => { console.error("Error fetching categories:", err); setCategoriesList([]); });
  }, []);

  useEffect(() => {
    fetch('/api/settings/price')
      .then(res => res.json())
      .then(data => { if (data.price) setMembershipPrice(data.price); })
      .catch(() => {});
  }, []);

  const { register, handleSubmit, watch, trigger, setValue, formState: { errors } } = useReactHookForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hasGst: 'no',
      wantToLead: 'no',
    }
  });

  const selectedCategory = watch('category');
  const availableSubcategories = categoriesList.find(c => c.name === selectedCategory)?.subcategories || [];

  const nextStep = async (fieldsToValidate: (keyof FormData)[]) => {
    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep((prev) => Math.min(prev + 1, 6));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      // Create order via our backend
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (err) {
        console.error("API response was not JSON:", text);
        alert('Server Error Details: ' + text.substring(0, 100)); // Show some of the raw error
        throw new Error('API returned invalid JSON: ' + text.substring(0, 50));
      }
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to register application');
      }

      if (result.order) {
        const rzpKey = (import.meta as any).env.VITE_RAZORPAY_KEY_ID || result.razorpayKeyId;
        if (!rzpKey) {
          throw new Error('Razorpay Key ID is missing');
        }
        
        // Load razorpay script
        const loadScript = () => new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });

        const res = await loadScript();
        if (!res) {
          throw new Error('Razorpay SDK failed to load');
        }

        // Store pending app info for ondismiss polling (UPI QR fallback)
        pendingAppRef.current = {
          applicationId: result.applicationId,
          founderName: data.founderName,
          businessName: data.businessName,
        };

        navigatedRef.current = false;
        const goToSuccess = (founderName: string, businessName: string, amountPaid: number, transactionId: string) => {
          if (navigatedRef.current) return;
          navigatedRef.current = true;
          navigate('/apply/success', { state: { founderName, businessName, amountPaid, transactionId } });
        };

        const options = {
          key: rzpKey,
          amount: result.order.amount,
          currency: result.order.currency,
          name: 'Women Founders Circle',
          description: 'Annual Membership fee',
          order_id: result.order.id,
          handler: async function (response: any) {
            try {
              // Close modal first so navigate works cleanly
              if (rzpRef.current) rzpRef.current.close();

              const verifyRes = await fetch('/api/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  applicationId: result.applicationId
                }),
              });
              const verifyResult = await verifyRes.json();
              if (verifyResult.success) {
                goToSuccess(data.founderName, data.businessName, verifyResult.amountPaid || membershipPrice, response.razorpay_payment_id);
              } else {
                alert('Payment verification failed. Please contact support with ID: ' + response.razorpay_payment_id);
                setIsSubmitting(false);
              }
            } catch (err) {
              console.error('Verify error:', err);
              setIsSubmitting(false);
            }
          },
          prefill: {
            name: data.founderName,
            email: data.email,
            contact: data.whatsapp,
          },
          theme: {
            color: '#3D1E5C',
          },
          modal: {
            // UPI QR fix: when modal closes (user paid via QR and modal auto-dismissed
            // or user manually closed), poll the server to detect completed payments
            ondismiss: async function() {
              const pending = pendingAppRef.current;
              if (!pending?.applicationId) {
                setIsSubmitting(false);
                return;
              }
              try {
                // Poll up to 3 times with 1.5s gaps to catch async UPI confirmations
                let paid = false;
                for (let i = 0; i < 3; i++) {
                  await new Promise(r => setTimeout(r, i === 0 ? 500 : 1500));
                  const res = await fetch(`/api/payment-status/${pending.applicationId}`);
                  const data = await res.json();
                  if (data.paid) {
                    paid = true;
                    goToSuccess(data.founderName || pending.founderName, data.businessName || pending.businessName, data.amountPaid || membershipPrice, data.transactionId);
                    break;
                  }
                }
                if (!paid) setIsSubmitting(false);
              } catch {
                setIsSubmitting(false);
              }
            }
          }
        };

        const rzp1 = new (window as any).Razorpay(options);
        rzpRef.current = rzp1;
        rzp1.on('payment.failed', function (response: any) {
          console.error('Payment failed:', response.error);
          alert('Payment failed: ' + (response.error?.description || 'Please try again.'));
          setIsSubmitting(false);
        });
        rzp1.open();
      } else {
        // Fallback or missing razorpay configs (local dev tests)
        console.warn('Razorpay keys not configured. Simulating success.');
        setTimeout(() => {
          setIsSubmitting(false);
          navigate('/apply/success', { state: { founderName: data.founderName, amountPaid: membershipPrice, transactionId: `sim_${Date.now()}`, businessName: data.businessName }});
        }, 1500);
      }
    } catch (e: any) {
      console.error(e);
      alert('Error processing application: ' + e.message);
      setIsSubmitting(false);
    }
  };

  const currentZone = watch('zone');
  const wantToLead = watch('wantToLead');

  return (
    <div className="min-h-screen bg-bg pt-24 pb-12 flex flex-col md:flex-row">
      {/* Left Sidebar - Progress */}
      <div className="w-full md:w-1/3 lg:w-1/4 p-8 md:border-r border-border md:fixed md:h-[calc(100vh-6rem)] overflow-y-auto">
        <h2 className="font-serif text-3xl text-primary mb-8 tracking-tight">Your Application</h2>
        
        <div className="relative">
          <div className="absolute left-3.5 top-0 bottom-0 w-px bg-border z-0"></div>
          <div className="space-y-6 relative z-10">
            {STEPS.map((s) => (
              <div key={s.id} className="flex items-center gap-4">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > s.id 
                    ? 'bg-gold text-primary hover:bg-[#E6B762] cursor-pointer' 
                    : step === s.id 
                      ? 'bg-primary text-gold border-2 border-primary' 
                      : 'bg-trust text-muted border border-border'
                }`}
                onClick={() => { if (step > s.id) setStep(s.id); }}
                >
                  {step > s.id ? <Check size={14} /> : s.id}
                </div>
                <span className={`text-sm font-medium ${step === s.id ? 'text-primary' : 'text-muted'}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 p-6 bg-trust rounded-xl border border-border/50">
          <h4 className="font-serif text-lg text-primary mb-2">Why apply?</h4>
          <p className="text-sm text-muted mb-4">You're securing the exlusive seat for your business category in your selected zone.</p>
          <div className="text-xs font-medium text-charcoal bg-white px-3 py-2 rounded shadow-sm border border-border">
            14 spots left in current cohort
          </div>
        </div>
      </div>

      {/* Right Content - Form */}
      <div className="w-full md:w-2/3 lg:w-3/4 md:ml-auto p-4 md:p-8 lg:p-12">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-border p-6 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <form onSubmit={handleSubmit(onSubmit, (errs) => {
                console.log("Validation Errors: ", errs);
                const errorMessages = Object.values(errs).map(e => e?.message).filter(Boolean);
                if (errorMessages.length > 0) {
                  alert("Please check your inputs:\n" + errorMessages.join('\n'));
                } else {
                  alert("Please ensure all required fields are filled.");
                }
              })} className="space-y-6">
                
                {/* STEP 1: Identity */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-3xl text-primary mb-2">Let's start with you</h3>
                      <p className="text-muted text-sm">Tell us about your brand and identity.</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">Business Name *</label>
                        <input {...register('businessName')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="Your Brand Name" />
                        {errors.businessName && <p className="text-xs text-coral mt-1">{errors.businessName.message}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">Founder's Full Name *</label>
                        <input {...register('founderName')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="Jane Doe" />
                        {errors.founderName && <p className="text-xs text-coral mt-1">{errors.founderName.message}</p>}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">WhatsApp Number *</label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/50">+91</span>
                            <input {...register('whatsapp')} className="w-full pl-12 pr-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="98765 43210" />
                          </div>
                          {errors.whatsapp && <p className="text-xs text-coral mt-1">{errors.whatsapp.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Official Email ID *</label>
                          <input type="email" {...register('email')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="hello@brand.com" />
                          {errors.email && <p className="text-xs text-coral mt-1">{errors.email.message}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">
                          Upload your Pic of the seller <span className="text-coral text-xs ml-1">(strictly no brand logos, need to have personal pic)</span> *
                        </label>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              // Compress image before creating base64
                              const img = new Image();
                              img.src = URL.createObjectURL(file);
                              await new Promise((resolve) => (img.onload = resolve));
                              const canvas = document.createElement('canvas');
                              const MAX_WIDTH = 800;
                              const scaleSize = MAX_WIDTH / img.width;
                              canvas.width = MAX_WIDTH;
                              canvas.height = img.height * scaleSize;
                              const ctx = canvas.getContext('2d');
                              ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                              const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                              setValue('imageUrl', compressedBase64, { shouldValidate: true });
                            }
                          }}
                          className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors bg-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-charcoal" 
                        />
                        {watch('imageUrl') && watch('imageUrl').startsWith('data:image') && (
                          <div className="mt-2 w-24 h-24 rounded overflow-hidden border border-border">
                            <img src={watch('imageUrl')} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                        {errors.imageUrl && <p className="text-xs text-coral mt-1">{errors.imageUrl.message}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">Business Address *</label>
                        <textarea {...register('address')} rows={2} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors resizer-none" placeholder="Primary operating address in Bangalore" />
                        {errors.address && <p className="text-xs text-coral mt-1">{errors.address.message}</p>}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Instagram/LinkedIn URL *</label>
                          <input {...register('socialLink')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="https://instagram.com/..." />
                          {errors.socialLink && <p className="text-xs text-coral mt-1">{errors.socialLink.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Website URL (Optional)</label>
                          <input {...register('website')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="https://..." />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <MagneticButton type="button" onClick={() => nextStep(['businessName', 'founderName', 'whatsapp', 'email', 'imageUrl', 'address', 'socialLink'])}>Continue <ChevronRight size={16} className="ml-1"/></MagneticButton>
                    </div>
                  </div>
                )}

                {/* STEP 2: Geography */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-3xl text-primary mb-2">Where in Bangalore?</h3>
                      <p className="text-muted text-sm">Select your primary zone to lock in your category.</p>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-primary mb-3">Select your Zone *</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {ZONES.map(z => (
                            <label key={z.id} className="relative block">
                              <input type="radio" value={z.name} {...register('zone')} className="peer sr-only" />
                              <div className="px-4 py-4 rounded-xl border border-border bg-trust/30 cursor-pointer peer-checked:border-gold peer-checked:bg-gold/5 peer-checked:shadow-sm transition-all text-center h-full">
                                <div className="font-serif text-primary mb-1">{z.name}</div>
                                <div className="text-[10px] text-muted">{z.areas.substring(0, 40)}{z.areas.length > 40 ? '...' : ''}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                        {errors.zone && <p className="text-xs text-coral mt-2">{errors.zone.message}</p>}
                      </div>

                      {currentZone && (
                        <div className="p-4 bg-trust rounded-lg border border-border border-dashed flex items-center justify-between">
                          <span className="text-sm font-medium text-primary">Availability in this zone:</span>
                          <span className="text-xs bg-gold text-primary font-bold px-2 py-1 rounded">12 seats left</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Specific Area *</label>
                          <input {...register('area')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="E.g., HSR Layout Sector 2" />
                          {errors.area && <p className="text-xs text-coral mt-1">{errors.area.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Pincode *</label>
                          <input {...register('pincode')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="560102" />
                          {errors.pincode && <p className="text-xs text-coral mt-1">{errors.pincode.message}</p>}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between">
                      <button type="button" onClick={prevStep} className="text-charcoal hover:text-primary px-4 py-2 font-medium">Back</button>
                      <MagneticButton type="button" onClick={() => nextStep(['zone', 'area', 'pincode'])}>Continue <ChevronRight size={16} className="ml-1"/></MagneticButton>
                    </div>
                  </div>
                )}

                {/* STEP 3: Business */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-3xl text-primary mb-2">Tell us about your business</h3>
                      <p className="text-muted text-sm">This helps us verify category availability.</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">Business Category *</label>
                        <select {...register('category')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors bg-white appearance-none">
                          <option value="">Select a category...</option>
                          {categoriesList.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                        {errors.category && <p className="text-xs text-coral mt-1">{errors.category.message}</p>}
                      </div>
                      
                      {availableSubcategories.length > 0 && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                          <label className="block text-sm font-medium text-primary mb-1 mt-4">Subcategory (Optional)</label>
                          <select {...register('subcategory')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors bg-white appearance-none">
                            <option value="">Select a subcategory...</option>
                            {availableSubcategories.map(sub => (
                              <option key={sub.id} value={sub.name}>{sub.name}</option>
                            ))}
                          </select>
                          {errors.subcategory && <p className="text-xs text-coral mt-1">{errors.subcategory.message}</p>}
                        </motion.div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">Tell us more about your Products/Services *</label>
                        <textarea {...register('description')} rows={3} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors resizer-none" placeholder="We specialize in..." />
                        {errors.description && <p className="text-xs text-coral mt-1">{errors.description.message}</p>}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Nature of Business *</label>
                          <select {...register('nature')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors bg-white">
                            <option value="">Select...</option>
                            <option value="product">Product-Based</option>
                            <option value="service">Service-Based</option>
                            <option value="manufacturing">Manufacturing</option>
                            <option value="reselling">Reselling</option>
                            <option value="freelance">Freelancing/Consulting</option>
                          </select>
                          {errors.nature && <p className="text-xs text-coral mt-1">{errors.nature.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Avg. Ticket Size *</label>
                          <select {...register('ticketSize')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors bg-white">
                            <option value="">Select...</option>
                            <option value="under_1k">Under ₹1,000</option>
                            <option value="1k_5k">₹1,000 – ₹5,000</option>
                            <option value="5k_10k">₹5,000 – ₹10,000</option>
                            <option value="10k_50k">₹10,000 – ₹50,000</option>
                            <option value="above_50k">Above ₹50,000</option>
                          </select>
                          {errors.ticketSize && <p className="text-xs text-coral mt-1">{errors.ticketSize.message}</p>}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-primary mb-3">Do you have a GST Number?</label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" value="yes" {...register('hasGst')} className="accent-gold" />
                            <span className="text-sm">Yes</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" value="no" {...register('hasGst')} className="accent-gold" />
                            <span className="text-sm">No</span>
                          </label>
                        </div>
                        {watch('hasGst') === 'yes' && (
                          <div className="mt-3">
                            <input {...register('gstNumber')} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors" placeholder="Enter GST Number" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between">
                      <button type="button" onClick={prevStep} className="text-charcoal hover:text-primary px-4 py-2 font-medium">Back</button>
                      <MagneticButton type="button" onClick={() => nextStep(['category', 'subcategory', 'description', 'nature', 'ticketSize', 'hasGst'])}>Continue <ChevronRight size={16} className="ml-1"/></MagneticButton>
                    </div>
                  </div>
                )}

                {/* STEP 4: Pledge */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-3xl text-primary mb-2">Why you. Why now.</h3>
                      <p className="text-muted text-sm">We ensure only high-intent founders enter the circle.</p>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1">What makes your brand unique? Why should you be the only one in your category? *</label>
                        <textarea {...register('uniquePitch')} rows={4} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors resizer-none" placeholder="We have 98% retention because we..." />
                        {errors.uniquePitch && <p className="text-xs text-coral mt-1">{errors.uniquePitch.message}</p>}
                      </div>

                      <div className="p-5 border border-gold/30 bg-gold/5 rounded-xl">
                        <label className="block text-sm font-bold text-primary mb-3">Would you like to be an Area Lead?</label>
                        <p className="text-xs text-muted mb-4">Area Leads get a free pass, 10% revenue share, and organize local meetups.</p>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" value="yes" {...register('wantToLead')} className="accent-gold" />
                            <span className="text-sm font-medium">Yes, I want to lead</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" value="no" {...register('wantToLead')} className="accent-gold" />
                            <span className="text-sm font-medium">No, just standard membership</span>
                          </label>
                        </div>
                      </div>

                      {wantToLead === 'yes' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 pt-2">
                          <div>
                            <label className="block text-sm font-medium text-primary mb-1">Why do you want to lead your specific Area Chapter?</label>
                            <textarea {...register('leadReason')} rows={2} className="w-full px-4 py-3 rounded-lg border border-border focus:border-gold outline-none transition-colors resizer-none" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-primary mb-3">Can you dedicate 4-5 hours weekly to coordinate meetups?</label>
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" value="yes" {...register('canDedicateTime')} className="accent-gold" />
                                <span className="text-sm">Yes, absolutely</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" value="no" {...register('canDedicateTime')} className="accent-gold" />
                                <span className="text-sm">No, I'm too busy</span>
                              </label>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    <div className="pt-4 flex justify-between">
                      <button type="button" onClick={prevStep} className="text-charcoal hover:text-primary px-4 py-2 font-medium">Back</button>
                      <MagneticButton type="button" onClick={() => nextStep(['uniquePitch'])}>Continue to Review <ChevronRight size={16} className="ml-1"/></MagneticButton>
                    </div>
                  </div>
                )}

                {/* STEP 5: Review & Pay */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-3xl text-primary mb-2">Review & Join</h3>
                      <p className="text-muted text-sm">Check your details before locking in your seat.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="p-4 bg-trust rounded-xl border border-border text-sm">
                          <div className="flex justify-between items-center mb-2 pb-2 border-b border-border">
                            <span className="font-serif text-primary">Identity</span>
                            <button type="button" onClick={() => setStep(1)} className="text-gold text-xs underline">Edit</button>
                          </div>
                          <div className="text-muted">
                            <p className="font-bold text-charcoal">{watch('businessName')}</p>
                            <p>{watch('founderName')}</p>
                            <p>{watch('email')}</p>
                          </div>
                        </div>

                        <div className="p-4 bg-trust rounded-xl border border-border text-sm">
                          <div className="flex justify-between items-center mb-2 pb-2 border-b border-border">
                            <span className="font-serif text-primary">Zone Lock-in</span>
                            <button type="button" onClick={() => setStep(2)} className="text-gold text-xs underline">Edit</button>
                          </div>
                          <div className="text-muted">
                            <p className="font-bold text-charcoal">{ZONES.find(z => z.name === watch('zone'))?.name || 'Area'}</p>
                            <p>{watch('area')} - {watch('pincode')}</p>
                            <p className="mt-1 text-gold">
                              {watch('category')}
                              {watch('subcategory') && ` > ${watch('subcategory')}`}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="p-6 bg-primary text-white rounded-xl shadow-lg border border-gold/30">
                          <h4 className="font-serif text-gold text-xl mb-4">Payment Summary</h4>
                          
                          <div className="space-y-3 text-sm text-white/80 mb-6 pb-6 border-b border-white/10">
                            <div className="flex justify-between">
                              <span>Annual Founder Pass</span>
                              <span>₹{membershipPrice.toLocaleString('en-IN')}.00</span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-end mb-8">
                            <span className="text-sm font-bold">Total Pay</span>
                            <span className="font-serif text-3xl tracking-tight leading-none">₹{membershipPrice.toLocaleString('en-IN')}</span>
                          </div>

                          <label className="flex items-start gap-3 cursor-pointer mb-6 group">
                            <input type="checkbox" {...register('termsAccepted')} className="mt-1 w-4 h-4 accent-gold" />
                            <span className="text-xs text-white/60 leading-tight group-hover:text-white/80 transition-colors">
                              I agree to WFC Terms, Refund Policy, and Code of Conduct. I understand fees are non-refundable.
                            </span>
                          </label>
                          {errors.termsAccepted && <p className="text-xs text-coral -mt-4 mb-4">{errors.termsAccepted.message}</p>}

                          <MagneticButton type="submit" disabled={isSubmitting} className="w-full h-14 bg-gold text-primary hover:bg-[#E6B762]">
                            {isSubmitting ? 'Processing...' : `Pay ₹${membershipPrice.toLocaleString('en-IN')} via Razorpay →`}
                          </MagneticButton>
                          <p className="text-[10px] text-center text-white/40 mt-4">Secure payment via UPI, Cards, Net Banking</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button type="button" onClick={prevStep} className="text-charcoal hover:text-primary px-4 py-2 font-medium">Back</button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

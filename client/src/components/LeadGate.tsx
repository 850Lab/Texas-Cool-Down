import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CheckCircle, Loader2, Send } from "lucide-react";
import logoImg from "@assets/8B8FB852-2051-4013-9CFA-5D4816860347_1773425052680.png";

export interface GateFieldConfig {
  show: boolean;
  label: string;
  required: boolean;
}

export interface GateFormConfig {
  enabled: boolean;
  title: string;
  description: string;
  buttonText: string;
  successTitle: string;
  successMessage: string;
  fields: {
    name: GateFieldConfig;
    company: GateFieldConfig;
    phone: GateFieldConfig;
    email: GateFieldConfig;
    location: GateFieldConfig;
    startDate: GateFieldConfig;
    duration: GateFieldConfig;
    unitsNeeded: GateFieldConfig;
    leaseOrPurchase: GateFieldConfig;
    needGenerator: GateFieldConfig;
    notes: GateFieldConfig;
  };
}

const DEFAULT_CONFIG: GateFormConfig = {
  enabled: true,
  title: "Request Site Access",
  description: "Enter your details to view the full presentation.",
  buttonText: "Get Access",
  successTitle: "You're in.",
  successMessage: "Welcome. Scroll down to explore the full presentation.",
  fields: {
    name:            { show: true,  label: "Name",              required: true  },
    company:         { show: true,  label: "Company",           required: false },
    phone:           { show: true,  label: "Phone",             required: true  },
    email:           { show: true,  label: "Email",             required: false },
    location:        { show: false, label: "Job/Site Location", required: false },
    startDate:       { show: false, label: "Start Date",        required: false },
    duration:        { show: false, label: "Duration",          required: false },
    unitsNeeded:     { show: false, label: "Units Needed",      required: false },
    leaseOrPurchase: { show: false, label: "Interest",          required: false },
    needGenerator:   { show: false, label: "Need Generator?",   required: false },
    notes:           { show: false, label: "Additional Notes",  required: false },
  },
};

function buildSchema(fields: GateFormConfig["fields"]) {
  return z.object({
    name:            fields.name.required            ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    company:         fields.company.required         ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    phone:           fields.phone.required           ? z.string().min(7, "Valid phone required") : z.string().optional().or(z.literal("")),
    email:           fields.email.required           ? z.string().email("Valid email required") : z.string().email().optional().or(z.literal("")),
    location:        fields.location.required        ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    startDate:       fields.startDate.required       ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    duration:        fields.duration.required        ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    unitsNeeded:     fields.unitsNeeded.required     ? z.coerce.number().min(1) : z.coerce.number().optional().or(z.literal("").transform(() => undefined)),
    leaseOrPurchase: fields.leaseOrPurchase.required ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    needGenerator:   fields.needGenerator.required   ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
    notes:           fields.notes.required           ? z.string().min(1, "Required") : z.string().optional().or(z.literal("")),
  });
}

interface LeadGateProps {
  formConfig?: GateFormConfig;
  onUnlock: () => void;
}

export default function LeadGate({ formConfig, onUnlock }: LeadGateProps) {
  const cfg = formConfig ?? DEFAULT_CONFIG;
  const [succeeded, setSucceeded] = useState(false);

  const schema = useMemo(() => buildSchema(cfg.fields), [cfg.fields]);

  const form = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", company: "", phone: "", email: "",
      location: "", startDate: "", duration: "",
      unitsNeeded: "", leaseOrPurchase: "", needGenerator: "", notes: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/leads", { ...data, page: "gate" });
      return res.json();
    },
    onSuccess: () => {
      setSucceeded(true);
      setTimeout(() => {
        try { localStorage.setItem("tcdt_access", "1"); } catch {}
        onUnlock();
      }, 1800);
    },
  });

  const f = cfg.fields;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4"
      data-testid="lead-gate-overlay"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-b from-[#0d3a6e] to-[#1E6CB6] px-8 pt-8 pb-6 text-center">
          <img src={logoImg} alt="Texas Cool Down Trailers" className="h-28 w-auto mx-auto mb-3 drop-shadow-xl" />
          <h2 className="text-xl font-bold text-white" data-testid="text-gate-title">{cfg.title}</h2>
          <p className="text-blue-100 text-sm mt-1" data-testid="text-gate-description">{cfg.description}</p>
        </div>

        <div className="px-8 py-6">
          {succeeded ? (
            <div className="text-center py-6" data-testid="gate-success">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{cfg.successTitle}</h3>
              <p className="text-slate-500 text-sm">{cfg.successMessage}</p>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
                {(f.name.show || f.company.show) && (
                  <div className={`grid gap-3 ${f.name.show && f.company.show ? "grid-cols-2" : "grid-cols-1"}`}>
                    {f.name.show && (
                      <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.name.label}{f.name.required && " *"}</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl" data-testid="gate-input-name" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                    {f.company.show && (
                      <FormField control={form.control} name="company" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.company.label}{f.company.required && " *"}</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl" data-testid="gate-input-company" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                  </div>
                )}

                {(f.phone.show || f.email.show) && (
                  <div className={`grid gap-3 ${f.phone.show && f.email.show ? "grid-cols-2" : "grid-cols-1"}`}>
                    {f.phone.show && (
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.phone.label}{f.phone.required && " *"}</FormLabel>
                          <FormControl><Input {...field} type="tel" className="rounded-xl" data-testid="gate-input-phone" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                    {f.email.show && (
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.email.label}{f.email.required && " *"}</FormLabel>
                          <FormControl><Input {...field} type="email" className="rounded-xl" data-testid="gate-input-email" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                  </div>
                )}

                {(f.location.show || f.startDate.show) && (
                  <div className={`grid gap-3 ${f.location.show && f.startDate.show ? "grid-cols-2" : "grid-cols-1"}`}>
                    {f.location.show && (
                      <FormField control={form.control} name="location" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.location.label}{f.location.required && " *"}</FormLabel>
                          <FormControl><Input {...field} className="rounded-xl" data-testid="gate-input-location" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                    {f.startDate.show && (
                      <FormField control={form.control} name="startDate" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.startDate.label}{f.startDate.required && " *"}</FormLabel>
                          <FormControl><Input {...field} type="date" className="rounded-xl" data-testid="gate-input-startdate" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                  </div>
                )}

                {(f.duration.show || f.unitsNeeded.show) && (
                  <div className={`grid gap-3 ${f.duration.show && f.unitsNeeded.show ? "grid-cols-2" : "grid-cols-1"}`}>
                    {f.duration.show && (
                      <FormField control={form.control} name="duration" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.duration.label}{f.duration.required && " *"}</FormLabel>
                          <FormControl><Input {...field} placeholder="Weeks/months" className="rounded-xl" data-testid="gate-input-duration" /></FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                    {f.unitsNeeded.show && (
                      <FormField control={form.control} name="unitsNeeded" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.unitsNeeded.label}{f.unitsNeeded.required && " *"}</FormLabel>
                          <FormControl>
                            <Input
                              type="number" min={1} max={50}
                              value={field.value || ""}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : "")}
                              placeholder="1–50" className="rounded-xl" data-testid="gate-input-units"
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                  </div>
                )}

                {(f.leaseOrPurchase.show || f.needGenerator.show) && (
                  <div className={`grid gap-3 ${f.leaseOrPurchase.show && f.needGenerator.show ? "grid-cols-2" : "grid-cols-1"}`}>
                    {f.leaseOrPurchase.show && (
                      <FormField control={form.control} name="leaseOrPurchase" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.leaseOrPurchase.label}{f.leaseOrPurchase.required && " *"}</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl" data-testid="gate-select-interest">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="lease">Lease</SelectItem>
                              <SelectItem value="purchase">Purchase</SelectItem>
                              <SelectItem value="both">Both / Undecided</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                    {f.needGenerator.show && (
                      <FormField control={form.control} name="needGenerator" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-slate-600">{f.needGenerator.label}{f.needGenerator.required && " *"}</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="rounded-xl" data-testid="gate-select-generator">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="yes">Yes</SelectItem>
                              <SelectItem value="no">No</SelectItem>
                              <SelectItem value="unsure">Unsure</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )} />
                    )}
                  </div>
                )}

                {f.notes.show && (
                  <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-slate-600">{f.notes.label}{f.notes.required && " *"}</FormLabel>
                      <FormControl>
                        <Textarea {...field} className="rounded-xl resize-none" rows={3} data-testid="gate-textarea-notes" />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                )}

                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full rounded-full py-5 text-sm font-semibold bg-[#1E6CB6] text-white mt-2"
                  data-testid="gate-button-submit"
                >
                  {mutation.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin mr-2" />Submitting...</>
                  ) : (
                    <><Send className="w-4 h-4 mr-2" />{cfg.buttonText}</>
                  )}
                </Button>

                {mutation.isError && (
                  <p className="text-xs text-red-600 text-center" data-testid="gate-text-error">
                    Something went wrong. Please try again.
                  </p>
                )}
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { leadFormSchema, type LeadFormData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CheckCircle, FileText, Loader2, Send } from "lucide-react";

export default function PresentationForm({ page = "slide-site" }: { page?: string }) {
  const [catalogToken, setCatalogToken] = useState<string | null>(null);

  const form = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      company: "",
      phone: "",
      email: "",
      location: "",
      startDate: "",
      duration: "",
      unitsNeeded: 1,
      leaseOrPurchase: "",
      needGenerator: "",
      notes: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: LeadFormData) => {
      const res = await apiRequest("POST", "/api/leads", { ...data, page });
      return res.json();
    },
    onSuccess: (data: { catalogToken?: string }) => {
      if (data.catalogToken) {
        setCatalogToken(data.catalogToken);
      }
    },
  });

  const onSubmit = (data: LeadFormData) => {
    mutation.mutate(data);
  };

  if (mutation.isSuccess) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">
          Thank you
        </h3>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          We'll follow up to schedule your deployment review. Catalog & spec packet unlocked below.
        </p>
        {catalogToken && (
          <a
            href={`/catalog?token=${catalogToken}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-catalog-unlock"
          >
            <Button size="lg" className="rounded-full px-8 gap-2 bg-[#1E6CB6] text-white">
              <FileText className="w-4 h-4" />
              Unlock Catalog & Spec Packet
            </Button>
          </a>
        )}
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Name *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Full name" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Company</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Company name" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-company" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Phone *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Phone number" type="tel" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-phone" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Email</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Email address" type="email" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Job/Site Location</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="City + site" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-location" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Start Date</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Estimated start" type="date" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-start-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Duration</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Weeks/months" className="rounded-xl bg-white/80 border-slate-200" data-testid="input-duration" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="unitsNeeded"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Units Needed</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    placeholder="1–50"
                    className="rounded-xl bg-white/80 border-slate-200"
                    data-testid="input-units"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="leaseOrPurchase"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-700 text-sm">Interest</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="rounded-xl bg-white/80 border-slate-200" data-testid="select-interest">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="lease">Lease</SelectItem>
                    <SelectItem value="purchase">Purchase</SelectItem>
                    <SelectItem value="both">Both / Undecided</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="needGenerator"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-700 text-sm">Need generator?</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="rounded-xl bg-white/80 border-slate-200" data-testid="select-generator">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="unsure">Unsure</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-700 text-sm">Notes</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Additional details..."
                  className="rounded-xl bg-white/80 border-slate-200 resize-none"
                  rows={3}
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          size="lg"
          disabled={mutation.isPending}
          className="w-full rounded-full text-base font-semibold py-6 bg-[#1E6CB6] text-white"
          data-testid="button-submit-form"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Request Deployment Review
            </>
          )}
        </Button>

        {mutation.isError && (
          <p className="text-sm text-red-600 text-center" data-testid="text-form-error">
            Something went wrong. Please try again or call directly.
          </p>
        )}
      </form>
    </Form>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { FileText, Lock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function Catalog() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");

  const { data, isLoading, isError } = useQuery<{ valid: boolean; catalogUrl?: string }>({
    queryKey: ["/api/catalog/validate", token],
    queryFn: async () => {
      if (!token) return { valid: false };
      const res = await fetch(`/api/catalog/validate?token=${token}`, { credentials: "include" });
      return res.json();
    },
    enabled: !!token,
    retry: false,
  });

  if (!token) {
    return <CatalogGated />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E6CB6]" />
      </div>
    );
  }

  if (isError || !data?.valid) {
    return <CatalogGated />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/60">
          <div className="w-16 h-16 bg-[#1E6CB6]/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8 text-[#1E6CB6]" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 mb-2">Catalog & Spec Packet</h1>
          <p className="text-sm text-slate-500 mb-6">Your access has been verified. View or download the catalog below.</p>

          {data.catalogUrl ? (
            <a href={data.catalogUrl} target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="rounded-full px-8 bg-[#1E6CB6] text-white gap-2" data-testid="button-download-catalog">
                <FileText className="w-4 h-4" />
                Open Catalog
              </Button>
            </a>
          ) : (
            <p className="text-sm text-slate-400">Catalog file not yet uploaded. Please contact us for the spec packet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function CatalogGated() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/60">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 mb-2">Catalog Access</h1>
          <p className="text-sm text-slate-500 mb-6">
            Catalog provided during scheduled overview. Submit a deployment review request to unlock access.
          </p>
          <div className="flex flex-col gap-3">
            <a href="/">
              <Button size="lg" className="rounded-full px-8 bg-[#1E6CB6] text-white w-full" data-testid="button-back-home">
                Request Deployment Review
              </Button>
            </a>
            <a href="tel:409-540-8249" className="inline-flex items-center justify-center gap-2 text-sm text-slate-500">
              <Phone className="w-3.5 h-3.5" />
              409-540-8249
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

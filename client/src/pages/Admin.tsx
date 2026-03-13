import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Lock, Save, Upload, Trash2, LogOut, Loader2, Eye } from "lucide-react";

export default function Admin() {
  const { toast } = useToast();
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const { data: session } = useQuery<{ loggedIn: boolean }>({
    queryKey: ["/api/admin/session"],
    retry: false,
  });

  useEffect(() => {
    if (session?.loggedIn) setLoggedIn(true);
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      await apiRequest("POST", "/api/admin/login", { username, password });
      setLoggedIn(true);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/session"] });
    } catch {
      toast({ title: "Invalid credentials", variant: "destructive" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await apiRequest("POST", "/api/admin/logout");
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/60">
            <div className="w-14 h-14 bg-[#1E6CB6]/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Lock className="w-7 h-7 text-[#1E6CB6]" />
            </div>
            <h1 className="text-xl font-bold text-center text-slate-800 mb-6">Admin Access</h1>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="rounded-xl"
                data-testid="input-admin-username"
              />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="rounded-xl"
                data-testid="input-admin-password"
              />
              <Button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-full bg-[#1E6CB6] text-white"
                data-testid="button-admin-login"
              >
                {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return <AdminDashboard onLogout={handleLogout} />;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<string>("");

  const { data: content, isLoading } = useQuery<any>({
    queryKey: ["/api/content"],
  });

  const { data: leadsData } = useQuery<any[]>({
    queryKey: ["/api/admin/leads"],
  });

  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (content && !formData) {
      setFormData(JSON.parse(JSON.stringify(content)));
    }
  }, [content, formData]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", "/api/admin/content", data);
    },
    onSuccess: () => {
      toast({ title: "Content saved" });
      queryClient.invalidateQueries({ queryKey: ["/api/content"] });
    },
    onError: () => {
      toast({ title: "Failed to save", variant: "destructive" });
    },
  });

  const handleSave = () => {
    if (formData) saveMutation.mutate(formData);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);
    fd.append("target", uploadTarget);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const result = await res.json();
      if (result.path) {
        if (uploadTarget === "hero") {
          setFormData((prev: any) => ({
            ...prev,
            slides: { ...prev.slides, "1": { ...prev.slides["1"], heroImage: result.path } }
          }));
        } else if (uploadTarget.startsWith("material-")) {
          const idx = parseInt(uploadTarget.split("-")[1]);
          setFormData((prev: any) => {
            const mats = [...(prev.equipmentMaterials || [])];
            if (mats[idx]) mats[idx] = { ...mats[idx], imagePath: result.path };
            return { ...prev, equipmentMaterials: mats };
          });
        } else if (uploadTarget === "gallery") {
          setFormData((prev: any) => ({
            ...prev,
            gallery: [...(prev.gallery || []), result.path]
          }));
        } else if (uploadTarget === "catalog") {
          setFormData((prev: any) => ({
            ...prev,
            catalogFile: result.path
          }));
        }
        toast({ title: "File uploaded" });
      }
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerUpload = (target: string) => {
    setUploadTarget(target);
    setTimeout(() => fileInputRef.current?.click(), 100);
  };

  if (isLoading || !formData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E6CB6]" />
      </div>
    );
  }

  const updateField = (path: string, value: any) => {
    setFormData((prev: any) => {
      const clone = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let obj = clone;
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return clone;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} accept="image/*,.pdf" />

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="flex items-center justify-between px-6 h-14">
          <h1 className="text-base font-bold text-slate-800">Admin Dashboard</h1>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank">
              <Button size="sm" variant="outline" className="rounded-full text-xs gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                View Site
              </Button>
            </a>
            <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending} className="rounded-full text-xs bg-[#1E6CB6] text-white gap-1.5" data-testid="button-admin-save">
              {saveMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save All
            </Button>
            <Button size="sm" variant="outline" onClick={onLogout} className="rounded-full text-xs gap-1.5">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <Section title="Banner">
          <div className="flex items-center gap-4 mb-3">
            <Switch
              checked={formData.banner?.enabled || false}
              onCheckedChange={(v) => updateField("banner.enabled", v)}
            />
            <Label className="text-sm text-slate-600">Show banner</Label>
          </div>
          <Input
            value={formData.banner?.text || ""}
            onChange={(e) => updateField("banner.text", e.target.value)}
            placeholder="Banner text"
            className="rounded-xl"
          />
        </Section>

        <Section title="Lead Gate Form">
          <div className="flex items-center gap-4 mb-4">
            <Switch
              checked={formData.gateForm?.enabled !== false}
              onCheckedChange={(v) => updateField("gateForm.enabled", v)}
            />
            <Label className="text-sm text-slate-600">Enable gate (require form before viewing site)</Label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label className="text-xs text-slate-500">Form Title</Label>
              <Input
                value={formData.gateForm?.title || ""}
                onChange={(e) => updateField("gateForm.title", e.target.value)}
                className="rounded-xl mt-1"
                placeholder="Request Site Access"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Submit Button Text</Label>
              <Input
                value={formData.gateForm?.buttonText || ""}
                onChange={(e) => updateField("gateForm.buttonText", e.target.value)}
                className="rounded-xl mt-1"
                placeholder="Get Access"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Description (below title)</Label>
              <Input
                value={formData.gateForm?.description || ""}
                onChange={(e) => updateField("gateForm.description", e.target.value)}
                className="rounded-xl mt-1"
                placeholder="Enter your details to view the full presentation."
              />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Success Title</Label>
              <Input
                value={formData.gateForm?.successTitle || ""}
                onChange={(e) => updateField("gateForm.successTitle", e.target.value)}
                className="rounded-xl mt-1"
                placeholder="You're in."
              />
            </div>
            <div className="md:col-span-2">
              <Label className="text-xs text-slate-500">Success Message</Label>
              <Input
                value={formData.gateForm?.successMessage || ""}
                onChange={(e) => updateField("gateForm.successMessage", e.target.value)}
                className="rounded-xl mt-1"
                placeholder="Welcome. Scroll down to explore..."
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700 mb-3">Form Fields</p>
            <div className="space-y-3">
              {[
                { key: "name",            defaultLabel: "Name"              },
                { key: "company",         defaultLabel: "Company"           },
                { key: "phone",           defaultLabel: "Phone"             },
                { key: "email",           defaultLabel: "Email"             },
                { key: "location",        defaultLabel: "Job/Site Location" },
                { key: "startDate",       defaultLabel: "Start Date"        },
                { key: "duration",        defaultLabel: "Duration"          },
                { key: "unitsNeeded",     defaultLabel: "Units Needed"      },
                { key: "leaseOrPurchase", defaultLabel: "Interest"          },
                { key: "needGenerator",   defaultLabel: "Need Generator?"   },
                { key: "notes",           defaultLabel: "Additional Notes"  },
              ].map(({ key, defaultLabel }) => {
                const fieldPath = `gateForm.fields.${key}`;
                const fieldData = formData.gateForm?.fields?.[key] || { show: false, label: defaultLabel, required: false };
                return (
                  <div key={key} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <Switch
                      checked={fieldData.show || false}
                      onCheckedChange={(v) => updateField(`${fieldPath}.show`, v)}
                    />
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <Input
                        value={fieldData.label || defaultLabel}
                        onChange={(e) => updateField(`${fieldPath}.label`, e.target.value)}
                        className="rounded-lg text-xs h-8"
                        placeholder={defaultLabel}
                      />
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={fieldData.required || false}
                          onCheckedChange={(v) => updateField(`${fieldPath}.required`, v)}
                        />
                        <Label className="text-xs text-slate-500">Required</Label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        <Section title="Contact Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-slate-500">Name</Label>
              <Input value={formData.contact?.name || ""} onChange={(e) => updateField("contact.name", e.target.value)} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Title</Label>
              <Input value={formData.contact?.title || ""} onChange={(e) => updateField("contact.title", e.target.value)} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Phone</Label>
              <Input value={formData.contact?.phone || ""} onChange={(e) => updateField("contact.phone", e.target.value)} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label className="text-xs text-slate-500">Service Area</Label>
              <Input value={formData.serviceArea?.label || ""} onChange={(e) => updateField("serviceArea.label", e.target.value)} className="rounded-xl mt-1" />
            </div>
          </div>
          <div className="mt-3">
            <Label className="text-xs text-slate-500">Emails (one per line)</Label>
            <Textarea
              value={(formData.contact?.emails || []).join("\n")}
              onChange={(e) => updateField("contact.emails", e.target.value.split("\n").filter(Boolean))}
              className="rounded-xl mt-1 resize-none"
              rows={2}
            />
          </div>
        </Section>

        <Section title="Slide Content">
          {["1", "2", "3", "4", "5", "6"].map((num) => (
            <div key={num} className="mb-6 pb-6 border-b border-slate-100 last:border-0">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Slide {num}</h4>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-slate-500">Headline</Label>
                  <Input
                    value={formData.slides?.[num]?.headline || ""}
                    onChange={(e) => updateField(`slides.${num}.headline`, e.target.value)}
                    className="rounded-xl mt-1"
                  />
                </div>
                {formData.slides?.[num]?.subhead !== undefined && (
                  <div>
                    <Label className="text-xs text-slate-500">Subhead</Label>
                    <Input
                      value={formData.slides?.[num]?.subhead || ""}
                      onChange={(e) => updateField(`slides.${num}.subhead`, e.target.value)}
                      className="rounded-xl mt-1"
                    />
                  </div>
                )}
                {formData.slides?.[num]?.bullets && (
                  <div>
                    <Label className="text-xs text-slate-500">Bullets (one per line)</Label>
                    <Textarea
                      value={(formData.slides?.[num]?.bullets || []).join("\n")}
                      onChange={(e) => updateField(`slides.${num}.bullets`, e.target.value.split("\n").filter(Boolean))}
                      className="rounded-xl mt-1 resize-none"
                      rows={3}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </Section>

        <Section title="Hero Image">
          <div className="flex items-center gap-4">
            {formData.slides?.["1"]?.heroImage && (
              <img src={formData.slides["1"].heroImage} alt="Hero" className="w-32 h-20 object-cover rounded-xl border" />
            )}
            <Button size="sm" variant="outline" onClick={() => triggerUpload("hero")} className="rounded-full text-xs gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              Upload Hero
            </Button>
          </div>
        </Section>

        <Section title="Equipment Material Images">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(formData.equipmentMaterials || []).map((mat: any, i: number) => (
              <div key={i} className="text-center">
                <div className="w-full aspect-square bg-slate-100 rounded-xl mb-2 overflow-hidden border">
                  {mat.imagePath ? (
                    <img src={mat.imagePath} alt={mat.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">{mat.title}</div>
                  )}
                </div>
                <Button size="sm" variant="outline" onClick={() => triggerUpload(`material-${i}`)} className="rounded-full text-xs gap-1">
                  <Upload className="w-3 h-3" />
                  Upload
                </Button>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Gallery Images">
          <div className="flex flex-wrap gap-3 mb-4">
            {(formData.gallery || []).map((img: string, i: number) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border">
                <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  onClick={() => {
                    const g = [...(formData.gallery || [])];
                    g.splice(i, 1);
                    updateField("gallery", g);
                  }}
                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={() => triggerUpload("gallery")} className="rounded-full text-xs gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            Add Gallery Image
          </Button>
        </Section>

        <Section title="Catalog PDF">
          <div className="flex items-center gap-4">
            {formData.catalogFile && <span className="text-xs text-slate-500">{formData.catalogFile}</span>}
            <Button size="sm" variant="outline" onClick={() => triggerUpload("catalog")} className="rounded-full text-xs gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              {formData.catalogFile ? "Replace" : "Upload"} Catalog
            </Button>
          </div>
        </Section>

        <Section title="Deployment Details">
          <Textarea
            value={(formData.deploymentDetails || []).join("\n")}
            onChange={(e) => updateField("deploymentDetails", e.target.value.split("\n").filter(Boolean))}
            className="rounded-xl resize-none"
            rows={4}
          />
        </Section>

        <Section title="Recent Leads">
          {leadsData && leadsData.length > 0 ? (
            <div className="space-y-3">
              {leadsData.slice(0, 20).map((lead: any) => (
                <div key={lead.id} className="bg-white rounded-xl p-4 border border-slate-200/60 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-800">{lead.name}</p>
                      <p className="text-slate-500">{lead.company} — {lead.phone}</p>
                      {lead.email && <p className="text-slate-400">{lead.email}</p>}
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No leads yet.</p>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm">
      <h3 className="text-sm font-bold text-slate-800 mb-4">{title}</h3>
      {children}
    </div>
  );
}

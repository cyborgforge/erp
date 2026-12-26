"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Building2, Check, MapPin, Save, Settings2 } from "lucide-react";
import { Button } from "@erp/ui/components/Button";
import { Card } from "@erp/ui/components/Card";
import { facilities, type FacilityRecord, type FacilityType } from "@/data/facilities-mock";

type CreateTab = "details" | "location" | "operations";

const typeLabels: Record<FacilityType, string> = {
  OFFICE: "Office",
  DISTRIBUTION_CENTER: "Distribution center",
  WAREHOUSE: "Warehouse",
  STORE: "Store",
  MANUFACTURING: "Manufacturing",
};

const inputClass = "h-9 w-full rounded-md border border-[#DDE2E8] bg-white px-3 text-[11px] text-[#273142] outline-none transition focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/10";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <Card className="p-4 sm:p-5"><div className="mb-5"><h2 className="text-[13px] font-semibold text-[#273142]">{title}</h2><p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{description}</p></div>{children}</Card>;
}

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`block min-w-0 ${className}`}><span className="mb-1.5 block text-[10px] font-medium text-[#64748B]">{label}</span>{children}</label>;
}

export function FacilityFormPage({ mode }: { mode: "create" | "edit" }) {
  const [facility, setFacility] = useState<FacilityRecord>(() => mode === "edit" ? { ...facilities[2] } : ({
    facility_id: "", facility_code: "", facility_name: "", facility_type: "WAREHOUSE", description: "", parent_facility_id: null,
    is_storage_enabled: true, is_sales_enabled: false, is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true,
    address_line_1: "", address_line_2: "", city: "", state: "", postal_code: "", country_code: "IN", latitude: null, longitude: null,
    created_at: "", updated_at: "", deleted_at: null,
  }));
  const [activeTab, setActiveTab] = useState<CreateTab>("details");
  const [saved, setSaved] = useState(false);
  const update = <K extends keyof FacilityRecord>(key: K, value: FacilityRecord[K]) => {
    setFacility((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!facility.facility_name.trim() || !facility.facility_code.trim()) {
      setActiveTab("details");
      return;
    }
    setSaved(true);
  };

  const tabLabels = {
    details: { label: "Facility details", icon: <Building2 size={14} /> },
    location: { label: "Location & address", icon: <MapPin size={14} /> },
    operations: { label: "Operations & status", icon: <Settings2 size={14} /> },
  };

  return <div className="mx-auto min-w-0 max-w-[1440px] pb-8">
    <form onSubmit={handleSubmit} className="space-y-4">
      <header className="rounded-xl border border-[#E6EAF0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:px-6">
        <section aria-label="Facility title"><p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7A8799]">Facility master · {mode === "create" ? "New record" : "Edit record"}</p><h1 className="text-[19px] font-semibold text-[#273142]">{facility.facility_name || (mode === "create" ? "Create facility" : "Edit facility")}</h1><p className="mt-1 text-[11px] text-[#7A8799]">{mode === "create" ? "Enter the facility identity and initial configuration." : "Update facility details, location, and enabled operations."}</p></section>
        <section aria-label="Facility header details" className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {mode === "create" ? <>
          <Field label="Facility code"><input required className={`${inputClass} font-mono uppercase`} placeholder="e.g. BLR-WH-01" value={facility.facility_code} onChange={(event) => update("facility_code", event.target.value.toUpperCase())} /></Field>
          <Field label="Facility type"><select className={inputClass} value={facility.facility_type} onChange={(event) => update("facility_type", event.target.value as FacilityType)}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
          <Field label="Parent facility"><select className={inputClass} value={facility.parent_facility_id ?? ""} onChange={(event) => update("parent_facility_id", event.target.value || null)}><option value="">No parent facility</option>{facilities.map((item) => <option key={item.facility_id} value={item.facility_id}>{item.facility_name} · {item.facility_code}</option>)}</select></Field>
          <div className="flex items-end text-[10px] leading-4 text-[#7A8799]">You can set the location, operating modules, and status in the tabs below.</div>
          </> : <>
            <div><p className="text-[10px] text-[#7A8799]">Facility code</p><p className="mt-1 font-mono text-[12px] font-medium text-[#273142]">{facility.facility_code}</p></div>
            <div><p className="text-[10px] text-[#7A8799]">Facility type</p><p className="mt-1 text-[12px] font-medium text-[#273142]">{typeLabels[facility.facility_type]}</p></div>
            <div><p className="text-[10px] text-[#7A8799]">Location</p><p className="mt-1 text-[12px] font-medium text-[#273142]">{[facility.city, facility.state].filter(Boolean).join(", ") || "Not set"}</p></div>
            <div><p className="text-[10px] text-[#7A8799]">Record ID</p><p className="mt-1 font-mono text-[12px] font-medium text-[#273142]">{facility.facility_id.slice(0, 8)}</p></div>
          </>}
        </section>
      </header>

      {saved && <div role="status" className="rounded-lg border border-[#B7DEC4] bg-[#F0FAF3] px-4 py-2.5 text-[11px] font-medium text-[#18794E]">{mode === "create" ? "Facility created in this demo. The record is not persisted." : "Facility changes saved for this demo."}</div>}

      <div className="overflow-hidden rounded-xl border border-[#E6EAF0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div role="tablist" aria-label="New facility sections" className="flex gap-1 overflow-x-auto border-b border-[#E8EDF3] px-3 pt-2 sm:px-5">
          {(Object.keys(tabLabels) as CreateTab[]).map((tab) => {
            const selected = activeTab === tab;
            return <button key={tab} type="button" role="tab" aria-selected={selected} aria-controls="facility-create-panel" onClick={() => setActiveTab(tab)} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[11px] font-medium transition-colors ${selected ? "border-[#0B57D0] text-[#0B57D0]" : "border-transparent text-[#64748B] hover:text-[#273142]"}`}>{tabLabels[tab].icon}{tabLabels[tab].label}</button>;
          })}
        </div>

        <div id="facility-create-panel" role="tabpanel" className="min-w-0 p-4 sm:p-5">
          {activeTab === "details" && <Section title="Facility information" description="Identity and description shown throughout the ERP.">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2"><Field label="Facility name"><input required className={inputClass} placeholder="Enter facility name" value={facility.facility_name} onChange={(event) => update("facility_name", event.target.value)} /></Field>{mode === "edit" && <><Field label="Facility code"><input required className={`${inputClass} font-mono uppercase`} value={facility.facility_code} onChange={(event) => update("facility_code", event.target.value.toUpperCase())} /></Field><Field label="Facility type"><select className={inputClass} value={facility.facility_type} onChange={(event) => update("facility_type", event.target.value as FacilityType)}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field><Field label="Parent facility"><select className={inputClass} value={facility.parent_facility_id ?? ""} onChange={(event) => update("parent_facility_id", event.target.value || null)}><option value="">No parent facility</option>{facilities.filter((item) => item.facility_id !== facility.facility_id).map((item) => <option key={item.facility_id} value={item.facility_id}>{item.facility_name} · {item.facility_code}</option>)}</select></Field></>}<Field label="Description" className="sm:col-span-2"><textarea className={`${inputClass} min-h-20 resize-y py-2`} placeholder="Add a short description" value={facility.description ?? ""} onChange={(event) => update("description", event.target.value || null)} /></Field></div>
          </Section>}

          {activeTab === "location" && <Section title="Location and address" description="Set the facility’s registered address and map coordinates.">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2"><Field label="Address line 1"><input className={inputClass} value={facility.address_line_1 ?? ""} onChange={(event) => update("address_line_1", event.target.value || null)} /></Field><Field label="Address line 2"><input className={inputClass} value={facility.address_line_2 ?? ""} onChange={(event) => update("address_line_2", event.target.value || null)} /></Field><Field label="City"><input className={inputClass} value={facility.city ?? ""} onChange={(event) => update("city", event.target.value || null)} /></Field><Field label="State"><input className={inputClass} value={facility.state ?? ""} onChange={(event) => update("state", event.target.value || null)} /></Field><Field label="Postal code"><input className={inputClass} value={facility.postal_code ?? ""} onChange={(event) => update("postal_code", event.target.value || null)} /></Field><Field label="Country code"><input className={`${inputClass} uppercase`} value={facility.country_code ?? ""} onChange={(event) => update("country_code", event.target.value.toUpperCase() || null)} /></Field><Field label="Latitude"><input type="number" step="any" className={inputClass} value={facility.latitude ?? ""} onChange={(event) => update("latitude", event.target.value === "" ? null : Number(event.target.value))} /></Field><Field label="Longitude"><input type="number" step="any" className={inputClass} value={facility.longitude ?? ""} onChange={(event) => update("longitude", event.target.value === "" ? null : Number(event.target.value))} /></Field></div>
          </Section>}

          {activeTab === "operations" && <div className="grid items-start gap-4 xl:grid-cols-2">
            <Section title="Enabled operations" description="Choose the ERP modules available at this facility."><div className="space-y-2">{[["is_storage_enabled", "Inventory storage", "Receive and hold stock"], ["is_sales_enabled", "Sales", "Process customer sales"], ["is_purchase_enabled", "Purchasing", "Receive purchase orders"], ["is_manufacturing_enabled", "Manufacturing", "Record production activity"]].map(([key, label, detail]) => { const field = key as "is_storage_enabled" | "is_sales_enabled" | "is_purchase_enabled" | "is_manufacturing_enabled"; return <label key={key} className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E8EDF3] px-3 py-2.5 hover:bg-[#FAFBFC]"><input type="checkbox" checked={facility[field]} onChange={(event) => update(field, event.target.checked)} className="mt-0.5 size-3.5 accent-[#0B57D0]" /><span><span className="block text-[11px] font-medium text-[#273142]">{label}</span><span className="mt-0.5 block text-[9px] text-[#7A8799]">{detail}</span></span></label>; })}</div></Section>
            <Section title="Record status" description="Choose whether the new facility can be used in transactions."><label className="flex cursor-pointer items-center justify-between gap-3"><span><span className="block text-[11px] font-medium text-[#273142]">Facility active</span><span className="mt-0.5 block text-[9px] text-[#7A8799]">Inactive facilities remain available for historical reference.</span></span><input type="checkbox" checked={facility.is_active} onChange={(event) => update("is_active", event.target.checked)} className="size-4 accent-[#0B57D0]" /></label></Section>
          </div>}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-[#E6EAF0] pt-4"><Link href="/master/facility" className="inline-flex h-8 items-center rounded-md border border-[#E0E4EA] bg-white px-3 text-[11px] font-medium text-[#273142] hover:bg-[#F5F7FA]">Cancel</Link><Button type="submit" variant="primary" size="sm" leftIcon={saved ? <Check size={14} /> : <Save size={14} />} label={saved ? (mode === "create" ? "Facility created" : "Changes saved") : mode === "create" ? "Create facility" : "Save changes"} /></div>
    </form>
  </div>;
}

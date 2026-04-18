// "use client";

// import {useEffect, useState} from "react";
// import {useTranslations} from "next-intl";
// import {
//   collection,
//   doc,
//   getDoc,
//   getDocs,
//   serverTimestamp,
//   setDoc,
//   updateDoc
// } from "firebase/firestore";
// import {getDownloadURL, ref, uploadBytes} from "firebase/storage";
// import {db, storage} from "@/lib/firebase.client";

// const DEFAULT_FORM = {
//   name: "",
//   brand: "",
//   model: "",
//   year: "",
//   categoryId: "economy",
//   homeBranchId: "khobar_main",
//   status: "available",
//   pricePerDay: "",
//   pricePerMonth: "",
//   specs: {
//     seats: 5,
//     transmission: "automatic",
//     color: ""
//   }
// };

// export default function CarModal({open, onClose, initialCar=null}) {
//   const t = useTranslations("CarModal");
//   const c = useTranslations("Common");

//   const [form, setForm] = useState(DEFAULT_FORM);
//   const [plateNumber, setPlateNumber] = useState("");
//   const [categories, setCategories] = useState([]);
//   const [branches, setBranches] = useState([]);
//   const [file, setFile] = useState(null);
//   const [saving, setSaving] = useState(false);
//   const isEdit = !!initialCar?.id;

//   useEffect(() => {
//     if (!open) return;

//     (async () => {
//       const cats = await getDocs(collection(db, "carCategories"));
//       setCategories(cats.docs.map(d => ({id: d.id, ...d.data()})));

//       const br = await getDocs(collection(db, "branches"));
//       setBranches(br.docs.map(d => ({id: d.id, ...d.data()})));
//     })();
//   }, [open]);

//   useEffect(() => {
//     if (!open) return;

//     (async () => {
//       if (initialCar) {
//         setForm({
//           ...DEFAULT_FORM,
//           ...initialCar,
//           specs: {
//             ...DEFAULT_FORM.specs,
//             ...(initialCar.specs || {})
//           }
//         });

//         // load private doc
//         const privRef = doc(db, "carsPrivate", initialCar.id);
//         const privSnap = await getDoc(privRef);
//         setPlateNumber(privSnap.exists() ? (privSnap.data().plateNumber || "") : "");
//       } else {
//         setForm(DEFAULT_FORM);
//         setPlateNumber("");
//       }

//       setFile(null);
//     })();
//   }, [open, initialCar]);

//   function setField(name, value) {
//     setForm(prev => ({...prev, [name]: value}));
//   }

//   function setSpec(name, value) {
//     setForm(prev => ({...prev, specs: {...prev.specs, [name]: value}}));
//   }

//   async function uploadSingleImage(carId) {
//     if (!file) return null;

//     const safeName = `${Date.now()}-${file.name}`.replace(/\s+/g, "_");
//     const fileRef = ref(storage, `cars/${carId}/${safeName}`);
//     await uploadBytes(fileRef, file);
//     return await getDownloadURL(fileRef);
//   }

//   async function onSubmit(e) {
//     e.preventDefault();
//     setSaving(true);

//     try {
//       const yearNum = form.year ? Number(form.year) : null;
//       const dayNum = form.pricePerDay ? Number(form.pricePerDay) : null;
//       const monthNum = form.pricePerMonth ? Number(form.pricePerMonth) : null;
//       const seatsNum = form.specs?.seats ? Number(form.specs.seats) : null;

//       if (!form.name || !form.brand || !form.model || !yearNum || !dayNum || !monthNum || !seatsNum) {
//         alert(t("validationFill"));
//         setSaving(false);
//         return;
//       }

//       if (isEdit) {
//         const carId = initialCar.id;
//         const carRef = doc(db, "cars", carId);

//         const maybeUrl = await uploadSingleImage(carId);

//         await updateDoc(carRef, {
//           ...form,
//           year: yearNum,
//           pricePerDay: dayNum,
//           pricePerMonth: monthNum,
//           specs: {
//             ...form.specs,
//             seats: seatsNum
//           },
//           ...(maybeUrl ? {imageUrl: maybeUrl} : {}),
//           updatedAt: serverTimestamp()
//         });

//         // private
//         await setDoc(doc(db, "carsPrivate", carId), {
//           plateNumber: plateNumber || "",
//           updatedAt: serverTimestamp()
//         }, {merge: true});

//       } else {
//         const carRef = doc(collection(db, "cars"));
//         const carId = carRef.id;

//         const imageUrl = await uploadSingleImage(carId);

//         await setDoc(carRef, {
//           ...form,
//           year: yearNum,
//           pricePerDay: dayNum,
//           pricePerMonth: monthNum,
//           imageUrl: imageUrl || "",
//           specs: {
//             ...form.specs,
//             seats: seatsNum
//           },
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp()
//         });

//         await setDoc(doc(db, "carsPrivate", carId), {
//           plateNumber: plateNumber || "",
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp()
//         });
//       }

//       onClose();
//     } catch (err) {
//       console.error(err);
//       alert(err?.message || "Error");
//     } finally {
//       setSaving(false);
//     }
//   }

//   if (!open) return null;

//   return (
//     <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
//       <div className="w-full max-w-2xl ui-card p-5 bg-surface">
//         <div className="flex items-start justify-between gap-4 mb-4">
//           <div>
//             <div className="text-xl font-black">{isEdit ? t("editTitle") : t("addTitle")}</div>
//             <div className="text-sm text-secondary">{t("hint")}</div>
//           </div>

//           <button className="ui-btn ui-btn-danger" type="button" onClick={onClose}>
//             {c("close")}
//           </button>
//         </div>

//         <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
//           {/* Admin only */}
//           <div className="md:col-span-2">
//             <div className="text-sm mb-1">{t("fields.plateNumber")}</div>
//             <input className="ui-input" value={plateNumber} onChange={e => setPlateNumber(e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.displayName")}</div>
//             <input className="ui-input" value={form.name} onChange={e=>setField("name", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.brand")}</div>
//             <input className="ui-input" value={form.brand} onChange={e=>setField("brand", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.model")}</div>
//             <input className="ui-input" value={form.model} onChange={e=>setField("model", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.year")}</div>
//             <input className="ui-input" type="number" value={form.year} onChange={e=>setField("year", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.category")}</div>
//             <select className="ui-input" value={form.categoryId} onChange={e=>setField("categoryId", e.target.value)}>
//               {categories.map(ca => <option key={ca.id} value={ca.id}>{ca.name || ca.id}</option>)}
//             </select>
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.homeBranch")}</div>
//             <select className="ui-input" value={form.homeBranchId} onChange={e=>setField("homeBranchId", e.target.value)}>
//               {branches.map(b => <option key={b.id} value={b.id}>{b.name || b.id}</option>)}
//             </select>
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.pricePerDay")}</div>
//             <input className="ui-input" type="number" value={form.pricePerDay} onChange={e=>setField("pricePerDay", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.pricePerMonth")}</div>
//             <input className="ui-input" type="number" value={form.pricePerMonth} onChange={e=>setField("pricePerMonth", e.target.value)} />
//           </div>

//           {/* Public specs */}
//           <div>
//             <div className="text-sm mb-1">{t("fields.seats")}</div>
//             <input className="ui-input" type="number" value={form.specs.seats} onChange={e=>setSpec("seats", e.target.value)} />
//           </div>

//           <div>
//             <div className="text-sm mb-1">{t("fields.transmission")}</div>
//             <select className="ui-input" value={form.specs.transmission} onChange={e=>setSpec("transmission", e.target.value)}>
//               <option value="automatic">{t("transmissionOptions.automatic")}</option>
//               <option value="manual">{t("transmissionOptions.manual")}</option>
//             </select>
//           </div>

//           <div className="md:col-span-2">
//             <div className="text-sm mb-1">{t("fields.color")}</div>
//             <input className="ui-input" value={form.specs.color} onChange={e=>setSpec("color", e.target.value)} />
//           </div>

//           {/* single image */}
//           <div className="md:col-span-2">
//             <div className="text-sm mb-1">{t("fields.image")}</div>
//             <input className="ui-input" type="file" accept="image/*" onChange={(e)=>setFile(e.target.files?.[0] || null)} />
//           </div>

//           <div className="md:col-span-2 flex gap-3 justify-end mt-2">
//             <button className="ui-btn ui-btn-danger" type="button" onClick={onClose}>
//               {c("cancel")}
//             </button>
//             <button className="ui-btn ui-btn-primary" disabled={saving} type="submit">
//               {saving ? c("saving") : c("save")}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }


"use client";

import {useEffect, useState} from "react";
import {useTranslations} from "next-intl";
import {
  collection, doc, getDoc, getDocs,
  serverTimestamp, setDoc, updateDoc
} from "firebase/firestore";
import {getDownloadURL, ref, uploadBytes} from "firebase/storage";
import {db, storage} from "@/lib/firebase.client";

const DEFAULTS = {
  name: "", brand: "", model: "", year: "",
  categoryId: "economy", homeBranchId: "khobar_main",
  status: "available", pricePerDay: "", pricePerMonth: "",
  specs: {seats: 5, transmission: "automatic", color: ""}
};

export default function CarModal({open, onClose, initialCar = null}) {
  const t = useTranslations("CarModal");
  const c = useTranslations("Common");

  const [form, setForm] = useState(DEFAULTS);
  const [plate, setPlate] = useState("");
  const [cats, setCats] = useState([]);
  const [branches, setBranches] = useState([]);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const isEdit = !!initialCar?.id;

  // Load lookups
  useEffect(() => {
    if (!open) return;
    (async () => {
      const [c, b] = await Promise.all([
        getDocs(collection(db, "carCategories")),
        getDocs(collection(db, "branches"))
      ]);
      setCats(c.docs.map(d => ({id: d.id, ...d.data()})));
      setBranches(b.docs.map(d => ({id: d.id, ...d.data()})));
    })();
  }, [open]);

  // Populate form
  useEffect(() => {
    if (!open) return;
    (async () => {
      if (initialCar) {
        setForm({...DEFAULTS, ...initialCar, specs: {...DEFAULTS.specs, ...(initialCar.specs || {})}});
        const snap = await getDoc(doc(db, "carsPrivate", initialCar.id));
        setPlate(snap.exists() ? (snap.data().plateNumber || "") : "");
      } else {
        setForm(DEFAULTS);
        setPlate("");
      }
      setFile(null);
    })();
  }, [open, initialCar]);

  const set = (k, v) => setForm(p => ({...p, [k]: v}));
  const setSpec = (k, v) => setForm(p => ({...p, specs: {...p.specs, [k]: v}}));

  async function upload(carId) {
    if (!file) return null;
    const name = `${Date.now()}-${file.name}`.replace(/\s+/g, "_");
    const r = ref(storage, `cars/${carId}/${name}`);
    await uploadBytes(r, file);
    return getDownloadURL(r);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const nums = {
        year: Number(form.year) || null,
        pricePerDay: Number(form.pricePerDay) || null,
        pricePerMonth: Number(form.pricePerMonth) || null,
        seats: Number(form.specs.seats) || null
      };

      if (!form.name || !form.brand || !form.model || !nums.year ||
          !nums.pricePerDay || !nums.pricePerMonth || !nums.seats || !plate.trim()) {
        alert(t("validationFill"));
        setSaving(false);
        return;
      }

      const data = {
        name: form.name, brand: form.brand, model: form.model,
        year: nums.year, categoryId: form.categoryId,
        homeBranchId: form.homeBranchId, status: form.status,
        pricePerDay: nums.pricePerDay, pricePerMonth: nums.pricePerMonth,
        specs: {...form.specs, seats: nums.seats},
        updatedAt: serverTimestamp()
      };

      if (isEdit) {
        const id = initialCar.id;
        const url = await upload(id);
        if (url) data.imageUrl = url;
        await updateDoc(doc(db, "cars", id), data);
        await setDoc(doc(db, "carsPrivate", id),
          {plateNumber: plate.trim(), updatedAt: serverTimestamp()},
          {merge: true}
        );
      } else {
        const carRef = doc(collection(db, "cars"));
        const id = carRef.id;
        data.imageUrl = (await upload(id)) || "";
        data.createdAt = serverTimestamp();
        await setDoc(carRef, data);
        await setDoc(doc(db, "carsPrivate", id), {
          plateNumber: plate.trim(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      onClose();
    } catch (err) {
      console.error(err);
      alert(err?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="ui-overlay" onClick={onClose}>
      <div className="ui-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-black">{isEdit ? t("editTitle") : t("addTitle")}</h2>
            <p className="text-sm text-secondary">{t("hint")}</p>
          </div>
          <button className="ui-btn ui-btn-outline ui-btn-sm" type="button" onClick={onClose}>
            {c("close")}
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-4">

          {/* Plate (admin only) */}
          <div>
            <label className="ui-label">{t("fields.plateNumber")} *</label>
            <input className="ui-input" value={plate} onChange={e => setPlate(e.target.value)} required />
          </div>

          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="ui-label">{t("fields.displayName")} *</label>
              <input className="ui-input" value={form.name} onChange={e => set("name", e.target.value)} required />
            </div>
            <div>
              <label className="ui-label">{t("fields.brand")} *</label>
              <input className="ui-input" value={form.brand} onChange={e => set("brand", e.target.value)} required />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="ui-label">{t("fields.model")} *</label>
              <input className="ui-input" value={form.model} onChange={e => set("model", e.target.value)} required />
            </div>
            <div>
              <label className="ui-label">{t("fields.year")} *</label>
              <input className="ui-input" type="number" value={form.year} onChange={e => set("year", e.target.value)} required />
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="ui-label">{t("fields.category")}</label>
              <select className="ui-input" value={form.categoryId} onChange={e => set("categoryId", e.target.value)}>
                {cats.map(ca => <option key={ca.id} value={ca.id}>{ca.name || ca.id}</option>)}
              </select>
            </div>
            <div>
              <label className="ui-label">{t("fields.homeBranch")}</label>
              <select className="ui-input" value={form.homeBranchId} onChange={e => set("homeBranchId", e.target.value)}>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name || b.id}</option>)}
              </select>
            </div>
          </div>

          {/* Row 4: Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="ui-label">{t("fields.pricePerDay")} *</label>
              <input className="ui-input" type="number" value={form.pricePerDay} onChange={e => set("pricePerDay", e.target.value)} required />
            </div>
            <div>
              <label className="ui-label">{t("fields.pricePerMonth")} *</label>
              <input className="ui-input" type="number" value={form.pricePerMonth} onChange={e => set("pricePerMonth", e.target.value)} required />
            </div>
          </div>

          {/* Row 5: Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="ui-label">{t("fields.seats")} *</label>
              <input className="ui-input" type="number" value={form.specs.seats} onChange={e => setSpec("seats", e.target.value)} required />
            </div>
            <div>
              <label className="ui-label">{t("fields.transmission")}</label>
              <select className="ui-input" value={form.specs.transmission} onChange={e => setSpec("transmission", e.target.value)}>
                <option value="automatic">{t("transmissionOptions.automatic")}</option>
                <option value="manual">{t("transmissionOptions.manual")}</option>
              </select>
            </div>
            <div>
              <label className="ui-label">{t("fields.color")}</label>
              <input className="ui-input" value={form.specs.color} onChange={e => setSpec("color", e.target.value)} />
            </div>
          </div>

          {/* Image */}
          <div>
            <label className="ui-label">{t("fields.image")}</label>
            <input className="ui-input" type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button className="ui-btn ui-btn-outline" type="button" onClick={onClose}>
              {c("cancel")}
            </button>
            <button className="ui-btn ui-btn-primary" type="submit" disabled={saving}>
              {saving ? c("saving") : c("save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
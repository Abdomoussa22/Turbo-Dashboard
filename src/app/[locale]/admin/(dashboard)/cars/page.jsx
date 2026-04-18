"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  collection,
  onSnapshot,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase.client";

import CarModal from "@/components/admin/cars/CarModal";
import CarCard from "@/components/admin/cars/CarCard";
import { deleteDoc } from "firebase/firestore";

export default function AdminCarsPage() {
  const t = useTranslations("AdminCarsPage");

  const [cars, setCars] = useState([]);
  const [catsMap, setCatsMap] = useState({});
  const [branches, setBranches] = useState([]);
  const [privateMap, setPrivateMap] = useState({}); // carId -> plateNumber

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editCar, setEditCar] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "cars"), (snap) => {
      setCars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    // categories map
    (async () => {
      const s = await getDocs(collection(db, "carCategories"));
      const m = {};
      s.docs.forEach((d) => {
        m[d.id] = d.data();
      });
      setCatsMap(m);

      const b = await getDocs(collection(db, "branches"));
      setBranches(b.docs.map((d) => ({ id: d.id, ...d.data() })));
    })();
  }, []);

  useEffect(() => {
    // admin-only plates (carsPrivate)
    const unsub = onSnapshot(collection(db, "carsPrivate"), (snap) => {
      const m = {};
      snap.docs.forEach((d) => {
        m[d.id] = d.data()?.plateNumber || "";
      });
      setPrivateMap(m);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    return cars.filter((c) => {
      const text =
        `${c.name || ""} ${c.brand || ""} ${c.model || ""}`.toLowerCase();
      const okText = !q || text.includes(q.toLowerCase());
      const okStatus =
        statusFilter === "all" ? true : c.status === statusFilter;
      const okCat =
        categoryFilter === "all" ? true : c.categoryId === categoryFilter;
      const okBranch =
        branchFilter === "all" ? true : c.homeBranchId === branchFilter;
      return okText && okStatus && okCat && okBranch;
    });
  }, [cars, q, statusFilter, categoryFilter, branchFilter]);

  // deleteCar
  async function setStatus(carId, status) {
    await updateDoc(doc(db, "cars", carId), { status });
  }

  async function deleteCar(car) {
    const ok = window.confirm(t("deleteConfirm"));
    if (!ok) return;

    await Promise.all([
      deleteDoc(doc(db, "cars", car.id)),
      deleteDoc(doc(db, "carsPrivate", car.id)),
    ]);
  }

  return (
    <div className="space-y-5">
      {/* controls */}
      <div className="ui-card p-5 bg-surface">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black">{t("title")}</h1>
            <p className="text-sm text-secondary">{t("subtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              className="ui-input w-full sm:w-56"
              placeholder={t("searchPlaceholder")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />

            <select
              className="ui-input w-full sm:w-44"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">{t("filters.allStatuses")}</option>
              <option value="available">{t("filters.available")}</option>
              <option value="reserved">{t("filters.reserved")}</option>
              <option value="rented">{t("filters.rented")}</option>
              <option value="maintenance">{t("filters.maintenance")}</option>
            </select>

            <select
              className="ui-input w-full sm:w-44"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">{t("filters.allCategories")}</option>
              {Object.keys(catsMap).map((id) => (
                <option key={id} value={id}>
                  {catsMap[id]?.name || id}
                </option>
              ))}
            </select>

            <select
              className="ui-input w-full sm:w-44"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
            >
              <option value="all">{t("filters.allBranches")}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name || b.id}
                </option>
              ))}
            </select>

            <button
              className="ui-btn ui-btn-primary"
              onClick={() => {
                setEditCar(null);
                setModalOpen(true);
              }}
            >
              {t("addCar")}
            </button>
          </div>
        </div>
      </div>

      {/* grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            categoryName={catsMap[car.categoryId]?.name}
            plateNumber={privateMap[car.id]}
            onEdit={() => {
              setEditCar(car);
              setModalOpen(true);
            }}
            onStatusChange={(status) => setStatus(car.id, status)}
            onDelete={() => deleteCar(car)}
          />
        ))}
      </div>

      <CarModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCar={editCar}
      />
    </div>
  );
}

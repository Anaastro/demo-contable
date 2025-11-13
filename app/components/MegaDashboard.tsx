'use client';

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/app/lib/firebaseConfig";

import GestionTransacciones, { Transaccion } from "@/app/components/GestionTransacciones";
import BancaCaja, { Movimiento } from "@/app/components/BancaCaja";
import InventariosCostos, { ItemInv } from "@/app/components/InventariosCostos";
import SueldosCumplimiento, { Nomina } from "@/app/components/SueldosCumplimiento";
import AnalisisAuditoria from "@/app/components/AnalisisAuditoria";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function MegaDashboard() {
  // Datos en tiempo real
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [inventario, setInventario] = useState<ItemInv[]>([]);
  const [nominas, setNominas] = useState<Nomina[]>([]);

  // --- Suscripciones a Firestore ---
  useEffect(() => {
    const unsubTrans = onSnapshot(
      query(collection(db, "transacciones"), orderBy("createdAt", "desc")),
      snapshot => setTransacciones(snapshot.docs.map(doc => doc.data() as Transaccion))
    );

    const unsubBanca = onSnapshot(
      query(collection(db, "banca_caja"), orderBy("createdAt", "desc")),
      snapshot => setMovimientos(snapshot.docs.map(doc => doc.data() as Movimiento))
    );

    const unsubInventario = onSnapshot(
      query(collection(db, "inventarios"), orderBy("createdAt", "desc")),
      snapshot => setInventario(snapshot.docs.map(doc => doc.data() as ItemInv))
    );

    const unsubNomina = onSnapshot(
      query(collection(db, "sueldos"), orderBy("createdAt", "desc")),
      snapshot => setNominas(snapshot.docs.map(doc => doc.data() as Nomina))
    );

    return () => {
      unsubTrans();
      unsubBanca();
      unsubInventario();
      unsubNomina();
    };
  }, []);

  // --- Preparar datos para gráficos ---
  const graficoTransacciones = transacciones.reduce((acc, t) => {
    const mes = t.fecha.slice(0, 7); // "YYYY-MM"
    const item = acc.find(a => a.name === mes);
    if (item) {
      if (t.tipo === "Ingreso") item.Ingreso += t.monto;
      else item.Gasto += t.monto;
    } else {
      acc.push({ name: mes, Ingreso: t.tipo === "Ingreso" ? t.monto : 0, Gasto: t.tipo === "Gasto" ? t.monto : 0 });
    }
    return acc;
  }, [] as { name: string; Ingreso: number; Gasto: number }[]);

  const saldoCaja = movimientos.filter(m => m.medio === "Caja").reduce((s, m) => s + (m.tipo === "Entrada" ? m.monto : -m.monto), 0);
  const saldoBanco = movimientos.filter(m => m.medio === "Banco").reduce((s, m) => s + (m.tipo === "Entrada" ? m.monto : -m.monto), 0);

  const graficoBanca = [
    { name: "Caja", Saldo: saldoCaja },
    { name: "Banco", Saldo: saldoBanco },
  ];

  const graficoInventario = inventario.map(it => ({
    name: it.nombre,
    Cantidad: it.cantidad,
    Costo: it.cantidad * it.costoUnitario,
  }));

  const totalNomina = nominas.reduce((s, n) => s + (n.neto || 0), 0);

  return (
    <main className="p-6 bg-gray-100 min-h-screen space-y-6">
      <h1 className="text-3xl font-bold mb-6">Mega Dashboard Contable</h1>

      {/* Componentes */}
      <GestionTransacciones />
      <BancaCaja />
      <InventariosCostos />
      <SueldosCumplimiento />
      <AnalisisAuditoria />

      {/* Gráficos resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="p-4 bg-white border rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Transacciones (Ingreso vs Gasto)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={graficoTransacciones}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Ingreso" stroke="#4ade80" />
              <Line type="monotone" dataKey="Gasto" stroke="#f87171" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="p-4 bg-white border rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Banca y Caja (Saldo)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={graficoBanca}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Saldo" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-4 bg-white border rounded-lg shadow col-span-1 md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Inventario y Costos</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={graficoInventario}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Cantidad" fill="#10b981" />
              <Bar dataKey="Costo" fill="#fbbf24" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-4 bg-white border rounded-lg shadow col-span-1 md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Total nómina</h2>
          <p className="text-2xl font-bold">${totalNomina.toFixed(2)}</p>
        </div>
      </div>
    </main>
  );
}

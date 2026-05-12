'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

// ── CONFIG ────────────────────────────────────────────────────────────────────
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
const TOKEN   = process.env.NEXT_PUBLIC_COGNITO_TOKEN || ''

function apiHeaders(): HeadersInit {
  const h: Record<string, string> = { 'Content-Type': 'application/json' }
  if (TOKEN) h['Authorization'] = TOKEN
  return h
}

// ── TYPES ─────────────────────────────────────────────────────────────────────
interface Registro {
  id: number
  nombre_completo: string
  rfc: string
  correo: string
  codigo_postal: string
  created_at: string
  updated_at: string
}

type Screen = 'list' | 'create' | 'edit'

const BLANK = { nombre_completo: '', rfc: '', correo: '', codigo_postal: '' }

// ── COMPONENT ─────────────────────────────────────────────────────────────────
export default function Page() {
  const [screen,    setScreen]    = useState<Screen>('list')
  const [registros, setRegistros] = useState<Registro[]>([])
  const [editing,   setEditing]   = useState<Registro | null>(null)
  const [form,      setForm]      = useState(BLANK)
  const [loading,   setLoading]   = useState(false)
  const [msg,       setMsg]       = useState<{ text: string; ok: boolean } | null>(null)

  // load list once on mount
  useEffect(() => { loadList() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function notify(text: string, ok: boolean) {
    setMsg({ text, ok })
    setTimeout(() => setMsg(null), 3500)
  }

  // ── API CALLS ──────────────────────────────────────────────────────────────

  async function loadList() {
    setLoading(true)
    try {
      const res  = await fetch(`${API_URL}/registros`, { headers: apiHeaders() })
      const data = await res.json()
      if (data.success || data.ok) {
        setRegistros(data.datos ?? [])
      } else {
        notify(data.mensaje ?? 'Error al cargar', false)
      }
    } catch {
      notify('No se pudo conectar con la API', false)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    setLoading(true)
    try {
      const res  = await fetch(`${API_URL}/registros`, {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success || data.ok) {
        notify('Registro creado', true)
        setForm(BLANK)
        setScreen('list')
        loadList()
      } else {
        const errMsg = data.errores?.join(', ') ?? data.mensaje ?? 'Error'
        notify(errMsg, false)
      }
    } catch {
      notify('Error de conexión', false)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdate() {
    if (!editing) return
    setLoading(true)
    try {
      const res  = await fetch(`${API_URL}/registros/${editing.id}`, {
        method: 'PUT',
        headers: apiHeaders(),
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success || data.ok) {
        notify('Registro actualizado', true)
        setEditing(null)
        setForm(BLANK)
        setScreen('list')
        loadList()
      } else {
        const errMsg = data.errores?.join(', ') ?? data.mensaje ?? 'Error'
        notify(errMsg, false)
      }
    } catch {
      notify('Error de conexión', false)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(`¿Eliminar registro #${id}?`)) return
    setLoading(true)
    try {
      const res  = await fetch(`${API_URL}/registros/${id}`, {
        method: 'DELETE',
        headers: apiHeaders(),
      })
      const data = await res.json()
      if (data.success || data.ok) {
        notify('Registro eliminado', true)
        loadList()
      } else {
        notify(data.mensaje ?? 'Error', false)
      }
    } catch {
      notify('Error de conexión', false)
    } finally {
      setLoading(false)
    }
  }

  function goCreate() {
    setForm(BLANK)
    setEditing(null)
    setScreen('create')
  }

  function goEdit(r: Registro) {
    setEditing(r)
    setForm({
      nombre_completo: r.nombre_completo,
      rfc: r.rfc,
      correo: r.correo,
      codigo_postal: r.codigo_postal,
    })
    setScreen('edit')
  }

  function goList() {
    setScreen('list')
    setEditing(null)
    setForm(BLANK)
  }

  function setField(k: keyof typeof BLANK) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))
  }

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div className={styles.root}>

      {/* HEADER */}
      <header className={styles.header}>
        <h1 className={styles.title}>Registros</h1>
        {screen === 'list' && (
          <button className={styles.btnPrimary} onClick={goCreate}>
            + Nuevo registro
          </button>
        )}
        {screen !== 'list' && (
          <button className={styles.btnGhost} onClick={goList}>
            ← Volver
          </button>
        )}
      </header>

      {/* TOAST */}
      {msg && (
        <div className={`${styles.toast} ${msg.ok ? styles.toastOk : styles.toastErr}`}>
          {msg.text}
        </div>
      )}

      <main className={styles.main}>

        {/* ── LIST ── */}
        {screen === 'list' && (
          <>
            {loading && <p className={styles.hint}>Cargando...</p>}

            {!loading && registros.length === 0 && (
              <p className={styles.hint}>No hay registros. Crea el primero.</p>
            )}

            {registros.length > 0 && (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>RFC</th>
                      <th>Correo</th>
                      <th>C.P.</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {registros.map(r => (
                      <tr key={r.id}>
                        <td className={styles.idCell}>#{r.id}</td>
                        <td>{r.nombre_completo}</td>
                        <td>{r.rfc}</td>
                        <td>{r.correo}</td>
                        <td>{r.codigo_postal}</td>
                        <td className={styles.rowActions}>
                          <button className={styles.btnEdit} onClick={() => goEdit(r)}>Editar</button>
                          <button className={styles.btnDelete} onClick={() => handleDelete(r.id)}>Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ── CREATE ── */}
        {screen === 'create' && (
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>Nuevo registro</h2>
            <FormFields form={form} setField={setField} />
            <div className={styles.formActions}>
              <button className={styles.btnGhost} onClick={goList}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleCreate} disabled={loading}>
                {loading ? 'Creando...' : 'Crear registro'}
              </button>
            </div>
          </div>
        )}

        {/* ── EDIT ── */}
        {screen === 'edit' && editing && (
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>Editando #{editing.id}</h2>
            <FormFields form={form} setField={setField} />
            <div className={styles.formActions}>
              <button className={styles.btnGhost} onClick={goList}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleUpdate} disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

// ── FORM FIELDS ───────────────────────────────────────────────────────────────
function FormFields({
  form,
  setField,
}: {
  form: typeof BLANK
  setField: (k: keyof typeof BLANK) => (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <div className={styles.fields}>
      <label className={styles.label}>
        Nombre completo
        <input placeholder="Juan Pérez García" value={form.nombre_completo} onChange={setField('nombre_completo')} />
      </label>
      <label className={styles.label}>
        RFC
        <input placeholder="PEGJ850101ABC" value={form.rfc} onChange={setField('rfc')} />
      </label>
      <label className={styles.label}>
        Correo electrónico
        <input placeholder="juan@ejemplo.com" value={form.correo} onChange={setField('correo')} />
      </label>
      <label className={styles.label}>
        Código postal
        <input placeholder="97000" value={form.codigo_postal} onChange={setField('codigo_postal')} />
      </label>
    </div>
  )
}

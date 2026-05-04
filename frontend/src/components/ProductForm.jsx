import { useState, useEffect } from 'react'
import './ProductForm.css'

const CATEGORIAS = ['Tecnología', 'Ropa', 'Libros', 'Alimentos', 'Hogar', 'Otro']

export default function ProductForm({ inicial, onSubmit, cargando, onCancel }) {
  const [form, setForm] = useState({
    titulo: '', descripcion: '', precio: '', categoria: '', imagen: ''
  })

  useEffect(() => {
    if (inicial) setForm({ ...inicial, precio: inicial.precio ?? '' })
    else setForm({ titulo: '', descripcion: '', precio: '', categoria: '', imagen: '' })
  }, [inicial])

  const set = e => setForm({ ...form, [e.target.name]: e.target.value })

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ ...form, precio: Number(form.precio) })
  }

  return (
    <form onSubmit={handleSubmit} className="pf-form">
      <div className="pf-grid">
        <div className="pf-field pf-full">
          <label>Título</label>
          <input name="titulo" value={form.titulo} onChange={set}
            placeholder="Ej: Laptop HP 14 pulgadas" required />
        </div>
        <div className="pf-field pf-full">
          <label>Descripción</label>
          <textarea name="descripcion" value={form.descripcion} onChange={set}
            placeholder="Describe tu producto..." required rows={3} />
        </div>
        <div className="pf-field">
          <label>Precio (COP)</label>
          <input name="precio" type="number" value={form.precio} onChange={set}
            placeholder="0" required min={0} />
        </div>
        <div className="pf-field">
          <label>Categoría</label>
          <select name="categoria" value={form.categoria} onChange={set} required>
            <option value="">Selecciona...</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="pf-field pf-full">
          <label>URL de imagen <span style={{ color: '#9ca3af' }}>(opcional)</span></label>
          <input name="imagen" value={form.imagen} onChange={set}
            placeholder="https://..." />
        </div>
      </div>
      <div className="pf-actions">
        <button type="submit" className="btn-primary" disabled={cargando}>
          {cargando ? 'Guardando...' : 'Guardar producto'}
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
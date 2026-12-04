'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '../../../../lib/adminApi'
import { useAdminToasts } from '../../../../components/admin/adminToast'

function emptyForm() {
  return {
    name: '',
    slug: '',
    title: 'Certified Astrologer',
    subtitle: '',
    brand: '',
    photo: '',
    qualificationsText: '',
    expertiseText: '',
    legacy: '',
    vision: '',
    motto: '',
    bio: '',
    highlight: '',
    whatsapp: '',
    sortOrder: 0,
    active: true,
  }
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function linesToList(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.replace(/^[-•*\s]+/, '').trim())
    .filter(Boolean)
}

function toForm(item) {
  return {
    name: item.name || '',
    slug: item.slug || '',
    title: item.title || 'Certified Astrologer',
    subtitle: item.subtitle || '',
    brand: item.brand || '',
    photo: item.photo || '',
    qualificationsText: (item.qualifications || []).join('\n'),
    expertiseText: (item.expertise || []).join('\n'),
    legacy: item.legacy || '',
    vision: item.vision || '',
    motto: item.motto || '',
    bio: item.bio || '',
    highlight: item.highlight || '',
    whatsapp: item.whatsapp || '',
    sortOrder: item.sortOrder ?? 0,
    active: item.active !== false,
  }
}

function toPayload(form) {
  return {
    name: form.name.trim(),
    slug: slugify(form.slug || form.name),
    title: form.title.trim() || 'Certified Astrologer',
    subtitle: form.subtitle.trim(),
    brand: form.brand.trim(),
    photo: form.photo.trim(),
    qualifications: linesToList(form.qualificationsText),
    expertise: linesToList(form.expertiseText),
    legacy: form.legacy.trim(),
    vision: form.vision.trim(),
    motto: form.motto.trim(),
    bio: form.bio.trim(),
    highlight: form.highlight.trim(),
    whatsapp: form.whatsapp.trim(),
    sortOrder: Number(form.sortOrder) || 0,
    active: form.active !== false,
  }
}

export default function AdminAstrologersPage() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [slugTouched, setSlugTouched] = useState(false)
  useAdminToasts(msg, error)

  async function load() {
    const data = await adminApi('/api/admin/astrologers')
    setList(data.astrologers || [])
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm())
    setSlugTouched(false)
    setError('')
    setMsg('')
    setFormOpen(true)
  }

  function openEdit(item) {
    setEditingId(item.id)
    setForm(toForm(item))
    setSlugTouched(true)
    setError('')
    setMsg('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm())
    setSlugTouched(false)
    setError('')
  }

  async function uploadPhoto(file) {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('kind', 'image')
      const data = await adminApi('/api/admin/upload', { method: 'POST', body })
      setForm((current) => ({ ...current, photo: data.url }))
      setMsg('Photo uploaded')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMsg('')
    try {
      const payload = toPayload(form)
      if (!payload.name) throw new Error('Name is required')
      if (!payload.slug) throw new Error('Slug is required')

      if (editingId) {
        await adminApi(`/api/admin/astrologers/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setMsg('Astrologer updated')
      } else {
        await adminApi('/api/admin/astrologers', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setMsg('Astrologer added')
      }
      await load()
      closeForm()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(item) {
    setSaving(true)
    setError('')
    setMsg('')
    try {
      await adminApi(`/api/admin/astrologers/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: item.active === false }),
      })
      await load()
      setMsg(item.active === false ? 'Published' : 'Hidden')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeItem(item) {
    if (!confirm(`Delete ${item.name}?`)) return
    setSaving(true)
    setError('')
    setMsg('')
    try {
      await adminApi(`/api/admin/astrologers/${item.id}`, { method: 'DELETE' })
      if (editingId === item.id) closeForm()
      await load()
      setMsg('Deleted')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="admin-page-sub">Loading astrologers…</p>
  }

  return (
    <div className="admin-settings">
      <div className="admin-page-head">
        <div>
          <p className="admin-kicker">Content</p>
          <h1 className="admin-page-title">Astrologers</h1>
          <p className="admin-page-sub" style={{ marginBottom: 0 }}>
            Public URL: /astrologer/slug — e.g. /astrologer/riya-gupta
          </p>
        </div>
        <button type="button" className="admin-btn" onClick={openAdd} disabled={saving}>
          Add astrologer
        </button>
      </div>

      {formOpen ? (
        <form className="admin-card" onSubmit={onSubmit} style={{ marginBottom: '1.5rem' }}>
          <div className="admin-card__head">
            <h2>{editingId ? 'Edit astrologer' : 'New astrologer'}</h2>
            <button type="button" className="admin-btn admin-btn--ghost" onClick={closeForm}>
              Cancel
            </button>
          </div>

          <div className="admin-form-grid">
            <label>
              <span>Name</span>
              <input
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value
                  setForm((f) => ({
                    ...f,
                    name,
                    slug: slugTouched ? f.slug : slugify(name),
                  }))
                }}
                required
              />
            </label>
            <label>
              <span>Slug (URL)</span>
              <input
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
                }}
                required
              />
            </label>
            <label>
              <span>Title</span>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Certified Astrologer"
              />
            </label>
            <label>
              <span>Subtitle</span>
              <input
                value={form.subtitle}
                onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                placeholder="Astrologicriya"
              />
            </label>
            <label>
              <span>Brand</span>
              <input
                value={form.brand}
                onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                placeholder="Astrologicriya"
              />
            </label>
            <label>
              <span>WhatsApp (optional)</span>
              <input
                value={form.whatsapp}
                onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                placeholder="91…"
              />
            </label>
            <label>
              <span>Sort order</span>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              />
            </label>
          </div>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Short highlight</span>
            <input
              value={form.highlight}
              onChange={(e) => setForm((f) => ({ ...f, highlight: e.target.value }))}
              placeholder="One line under the name"
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Motto</span>
            <input
              value={form.motto}
              onChange={(e) => setForm((f) => ({ ...f, motto: e.target.value }))}
              placeholder="Ancestral Wisdom. Spiritual Guidance. Modern Perspective."
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Qualifications (one per line)</span>
            <textarea
              rows={4}
              value={form.qualificationsText}
              onChange={(e) => setForm((f) => ({ ...f, qualificationsText: e.target.value }))}
              placeholder={'Master of Arts (M.A.)\nBachelor of Commerce (B.Com.)'}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Areas of expertise (one per line)</span>
            <textarea
              rows={6}
              value={form.expertiseText}
              onChange={(e) => setForm((f) => ({ ...f, expertiseText: e.target.value }))}
              placeholder={'Vedic Astrology and Kundali Analysis\nSpiritual Healing and Guidance'}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Legacy</span>
            <textarea
              rows={4}
              value={form.legacy}
              onChange={(e) => setForm((f) => ({ ...f, legacy: e.target.value }))}
              placeholder="Family lineage / ancestral wisdom"
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Vision &amp; philosophy</span>
            <textarea
              rows={6}
              value={form.vision}
              onChange={(e) => setForm((f) => ({ ...f, vision: e.target.value }))}
              placeholder="Approach and mission"
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            <span>Professional profile / bio</span>
            <textarea
              rows={6}
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Short bio fallback if legacy is empty"
            />
          </label>

          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
            <span>Photo</span>
            {form.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.photo}
                alt=""
                style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
              />
            ) : null}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <label className="admin-btn admin-btn--ghost" style={{ cursor: 'pointer' }}>
                {uploading ? 'Uploading…' : 'Upload photo'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadPhoto(file)
                    e.target.value = ''
                  }}
                />
              </label>
              <input
                style={{ flex: 1, minWidth: 200 }}
                value={form.photo}
                onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                placeholder="/images/astrologers/…"
              />
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '1rem',
            }}
          >
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            <span>Active (visible on site)</span>
          </label>

          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="admin-btn" disabled={saving || uploading}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create'}
            </button>
            {editingId && form.slug ? (
              <a
                className="admin-btn admin-btn--ghost"
                href={`/astrologer/${form.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                View page
              </a>
            ) : null}
          </div>
        </form>
      ) : null}

      <div className="admin-card">
        <div className="admin-card__head">
          <h2>All astrologers</h2>
          <span className="admin-page-sub" style={{ margin: 0 }}>
            {list.length} total
          </span>
        </div>
        {!list.length ? (
          <p className="admin-page-sub">No astrologers yet. Add one to create a profile page.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Astrologer</th>
                  <th>URL</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.photo}
                          alt=""
                          style={{
                            width: 44,
                            height: 44,
                            objectFit: 'cover',
                            borderRadius: 6,
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <strong>{item.name}</strong>
                          <div className="admin-page-sub" style={{ margin: 0 }}>
                            {item.title}
                            {item.subtitle ? ` · ${item.subtitle}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <a href={`/astrologer/${item.slug}`} target="_blank" rel="noreferrer">
                        /astrologer/{item.slug}
                      </a>
                    </td>
                    <td>{item.active !== false ? 'Active' : 'Hidden'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn--ghost"
                          onClick={() => openEdit(item)}
                          disabled={saving}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--ghost"
                          onClick={() => toggleActive(item)}
                          disabled={saving}
                        >
                          {item.active !== false ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--ghost"
                          onClick={() => removeItem(item)}
                          disabled={saving}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

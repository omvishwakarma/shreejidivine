import mongoose from 'mongoose'
import { safePublicImage } from '@/lib/media'

const astrologerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, default: 'Certified Astrologer', trim: true },
    subtitle: { type: String, default: '', trim: true },
    brand: { type: String, default: '', trim: true },
    photo: { type: String, default: '' },
    qualifications: { type: [String], default: [] },
    expertise: { type: [String], default: [] },
    /** Ancestral / legacy paragraph */
    legacy: { type: String, default: '' },
    /** Vision & philosophy */
    vision: { type: String, default: '' },
    motto: { type: String, default: '', trim: true },
    /** Longer professional bio shown under “Professional profile”. */
    bio: { type: String, default: '' },
    highlight: { type: String, default: '', trim: true },
    whatsapp: { type: String, default: '', trim: true },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

astrologerSchema.index({ active: 1, sortOrder: 1 })

function cleanList(values) {
  return Array.isArray(values)
    ? values.map((q) => String(q || '').trim()).filter(Boolean)
    : []
}

astrologerSchema.methods.toJSONSafe = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    slug: this.slug,
    title: this.title || 'Certified Astrologer',
    subtitle: this.subtitle || '',
    brand: this.brand || '',
    photo: safePublicImage(this.photo, ''),
    qualifications: cleanList(this.qualifications),
    expertise: cleanList(this.expertise),
    legacy: this.legacy || '',
    vision: this.vision || '',
    motto: this.motto || '',
    bio: this.bio || '',
    highlight: this.highlight || '',
    whatsapp: this.whatsapp || '',
    sortOrder: this.sortOrder ?? 0,
    active: this.active !== false,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  }
}

astrologerSchema.methods.toPublicJSON = function () {
  const full = this.toJSONSafe()
  return {
    name: full.name,
    slug: full.slug,
    title: full.title,
    subtitle: full.subtitle,
    brand: full.brand,
    photo: full.photo,
    qualifications: full.qualifications,
    expertise: full.expertise,
    legacy: full.legacy,
    vision: full.vision,
    motto: full.motto,
    bio: full.bio,
    highlight: full.highlight,
    whatsapp: full.whatsapp,
  }
}

if (mongoose.models.Astrologer) {
  delete mongoose.models.Astrologer
}

export const Astrologer = mongoose.model('Astrologer', astrologerSchema)

export function slugifyAstrologer(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

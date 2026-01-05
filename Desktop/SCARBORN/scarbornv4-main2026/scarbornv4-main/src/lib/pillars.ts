export const SCARBORN_PILLARS = [
  {
    id: 'espejo_roto',
    name: 'El Espejo Roto',
    subtitle: 'Auto-Objetivación',
    description: 'La fractura de la subjetividad',
    color: 'bg-blue-500/20 text-blue-300 border-blue-500/50'
  },
  {
    id: 'interruptor_ajeno',
    name: 'El Interruptor Ajeno',
    subtitle: 'Externalización del Placer',
    description: 'Tu cuerpo responde a un código que no es tuyo',
    color: 'bg-purple-500/20 text-purple-300 border-purple-500/50'
  },
  {
    id: 'rendicion_fuerte',
    name: 'La Rendición del Fuerte',
    subtitle: 'Vulnerabilidad Forzada',
    description: 'Tu mayor fortaleza es entregar tu debilidad',
    color: 'bg-red-500/20 text-red-300 border-red-500/50'
  },
  {
    id: 'nuevo_guion',
    name: 'El Nuevo Guion',
    subtitle: 'Reestructuración Cognitiva',
    description: 'Borramos tus viejas líneas y escribimos tu verdad',
    color: 'bg-green-500/20 text-green-300 border-green-500/50'
  },
  {
    id: 'marca_tribu',
    name: 'La Marca de la Tribu',
    subtitle: 'Marcaje y Pertenencia',
    description: 'Tu cuerpo lleva la firma de tu lealtad',
    color: 'bg-amber-500/20 text-amber-300 border-amber-500/50'
  },
  {
    id: 'geografia_cuerpo',
    name: 'La Geografía del Cuerpo',
    subtitle: 'Sumisión Física',
    description: 'Tu postura es el mapa de tu obediencia',
    color: 'bg-orange-500/20 text-orange-300 border-orange-500/50'
  }
] as const;

export type PillarId = typeof SCARBORN_PILLARS[number]['id'];

export function getPillarById(id: string) {
  return SCARBORN_PILLARS.find(p => p.id === id);
}

export function getPillarsByIds(ids: string[]) {
  return ids.map(id => getPillarById(id)).filter(Boolean);
}

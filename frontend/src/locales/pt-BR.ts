import { CarColor } from '../models/CarColor'
import { PaintWearLevel } from '../models/PaintWearLevel'

export const carColorLabels: Record<CarColor, string> = {
  [CarColor.WHITE]: 'Branco',
  [CarColor.BLACK]: 'Preto',
  [CarColor.SILVER]: 'Prata',
  [CarColor.GRAY]: 'Cinza',
  [CarColor.RED]: 'Vermelho',
  [CarColor.BLUE]: 'Azul',
  [CarColor.GREEN]: 'Verde',
  [CarColor.YELLOW]: 'Amarelo',
  [CarColor.ORANGE]: 'Laranja',
  [CarColor.BROWN]: 'Marrom',
  [CarColor.BEIGE]: 'Bege',
  [CarColor.GOLD]: 'Dourado',
  [CarColor.PURPLE]: 'Roxo',
}

export const paintWearLabels: Record<PaintWearLevel, string> = {
  [PaintWearLevel.FACTORY_NEW]: 'Nova de fábrica',
  [PaintWearLevel.SLIGHTLY_WORN]: 'Pouco desgastada',
  [PaintWearLevel.WORN]: 'Desgastada',
  [PaintWearLevel.HEAVILY_WORN]: 'Muito desgastada',
}

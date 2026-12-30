import { CarColor } from '../models/CarColor'
import { PaintWearLevel } from '../models/PaintWearLevel'
import type { AppLocalization } from './AppLocalization'

export class PortugueseAppLocalization implements AppLocalization {
  readonly locale = 'pt-BR'
  readonly pageTitle = 'Car Exposure | Exposição solar do veículo'
  readonly close = 'Fechar'
  readonly loading = 'Carregando…'
  readonly loadError = 'Não foi possível carregar os dados da garagem.'
  readonly retry = 'Tentar novamente'
  readonly howItWorks = 'Como funciona'
  readonly garage = 'Minha garagem'
  readonly overview = 'Visão geral'
  readonly exposureHistory = 'Histórico de exposições'
  readonly history = 'Histórico'
  readonly noExposures = 'Nenhuma exposição registrada.'
  readonly editExposure = 'Editar exposição'
  readonly deleteExposure = 'Excluir exposição'
  readonly noVehicles = 'Nenhum veículo cadastrado.'
  readonly editVehicle = 'Editar veículo'
  readonly deleteVehicle = 'Excluir veículo'
  readonly addVehicle = 'Adicionar veículo'
  readonly emptyGarage = 'Sua garagem está vazia'
  readonly emptyGarageHint =
    'Adicione um veículo para acompanhar a exposição ao sol e o desgaste estimado da pintura.'
  readonly onixImage = 'Ilustração do Chevrolet Onix Hatch RS preto'
  readonly imageUnavailable = 'Imagem indisponível'
  readonly addExposure = 'Registrar exposição'
  readonly register = 'Registrar'
  readonly removeVehicleTitle = 'Excluir veículo?'
  readonly removeExposureTitle = 'Excluir exposição?'
  readonly invalidInterval = 'O fim deve ser posterior ao início e estar no passado.'
  readonly connectionError = 'Falha de conexão. Tente novamente.'
  readonly saving = 'Salvando…'
  readonly confirmDelete = 'Confirmar exclusão'
  readonly save = 'Salvar'
  readonly removeExposure = 'O resumo será atualizado sem este intervalo.'
  readonly brand = 'Marca'
  readonly model = 'Modelo e versão'
  readonly year = 'Ano'
  readonly color = 'Cor'
  readonly locationError = 'Localização indisponível. Informe as coordenadas manualmente.'
  readonly manualCoordinates = 'Informe as coordenadas manualmente.'
  readonly startTime = 'Início (hora local)'
  readonly endTime = 'Fim (hora local)'
  readonly latitude = 'Latitude'
  readonly longitude = 'Longitude'
  readonly useLocation = 'Usar localização atual'
  readonly apiDocs = 'Documentação da API'
  readonly solarExposure = 'Exposição solar'
  readonly chartPeriod = 'Período do gráfico'
  readonly totalTime = 'Tempo total de exposição'
  readonly paintCondition = 'Estado da pintura'
  readonly wearEstimate = 'Como estimamos o desgaste'
  readonly newPaint = 'Nova'
  readonly nextStage = 'Próximo estágio'
  readonly lastStage = 'Último estágio'
  readonly noNextStage = 'Não há outro estágio previsto.'
  readonly weatherError =
    'Dados solares indisponíveis. Confira a conexão e o acesso à API Solar Irradiance da OpenWeather.'
  readonly overlap = 'Já existe uma exposição nesse horário.'
  readonly notFound = 'Registro não encontrado. Atualize a página.'
  readonly requestError = 'Não foi possível concluir. Confira os dados e tente novamente.'
  readonly instructions =
    'Adicione seu veículo e registre quando e onde ele ficou ao sol. A OpenWeather fornece a energia solar do intervalo.'
  readonly chartExplanation =
    'O gráfico agrupa cada registro pelo dia de início, no horário local. Os totais consideram todo o histórico.'
  readonly wearExplanation =
    'Estimamos o desgaste da pintura pela energia acumulada e projetamos o próximo estágio pela média diária. É uma estimativa desde o primeiro registro, sem medir a pintura real, sombra ou proteção do verniz.'

  paintWearLevel(level: PaintWearLevel): string {
    return this.paintWearLabels[level]
  }

  private readonly paintWearLabels: Record<PaintWearLevel, string> = {
    [PaintWearLevel.FACTORY_NEW]: 'Nova de fábrica',
    [PaintWearLevel.SLIGHTLY_WORN]: 'Pouco desgastada',
    [PaintWearLevel.WORN]: 'Desgastada',
    [PaintWearLevel.HEAVILY_WORN]: 'Muito desgastada',
  }

  carColor(color: CarColor): string {
    return this.carColorLabels[color]
  }

  private readonly carColorLabels: Record<CarColor, string> = {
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

  removeVehicle(model: string): string {
    return `Remover ${model} e seu histórico da garagem?`
  }

  lastDays(days: number): string {
    return `Últimos ${days} dias`
  }

  sunHours(hours: string): string {
    return `${hours} h no sol`
  }

  forecastDate(stage: PaintWearLevel, date: string): string {
    return `${this.paintWearLevel(stage)} em ${date}`
  }

  forecastEnergy(stage: PaintWearLevel, energy: string): string {
    return `${this.paintWearLevel(stage)} após mais ${energy} kWh/m²`
  }
}

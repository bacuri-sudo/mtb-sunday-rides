import type { Translations } from './en';

export const pt: Translations = {
  // Tabs
  tabRides: 'Calendário',
  tabTrails: 'Trilhas',
  tabMore: 'Outros',

  // Common
  back: 'Voltar',

  // Rides screen
  nextRides: 'Calendário',
  noUpcomingRides: 'Sem pedaladas agendadas',
  noUpcomingRidesHint: 'Sem trilhas planejadas.',

  // Trails screen
  rebasDoCerrado: 'Rebas do Cerrado',
  noTrailsYet: 'Nenhuma trilha ainda',
  noTrailsYetHint: 'Sem trilhas no catálogo.',
  searchTrails: 'Buscar trilhas',
  noSearchResults: 'Nenhuma trilha corresponde à sua busca',

  // More screen
  moreTitle: 'Outros',
  appearance: 'Aparência',
  language: 'Idioma',
  light: 'Claro',
  dark: 'Escuro',
  system: 'Sistema',
  languageAuto: 'Automático',
  languagePortuguese: 'Português',
  languageEnglish: 'Inglês',
  notifications: 'Notificações',
  notificationsDesc:
    'Receba lembretes aos sábados às 17h30 e avisos se uma pedalada mudar ou for cancelada.',
  notificationsOn: 'Ativadas',
  notificationsOff: 'Desativadas',
  notificationsIosInstall:
    'Para ativar notificações no iPhone, toque em Compartilhar no Safari, escolha "Adicionar à Tela de Início" e abra o app pelo ícone.',
  notificationsDenied:
    'As notificações estão bloqueadas. Permita-as nas configurações do navegador ou do aparelho para este site.',
  notificationsUnsupported: 'Este navegador não suporta notificações push.',
  notificationsError: 'Não foi possível atualizar as notificações. Tente novamente.',
  recommendations: 'Recomendações',
  recommendationsDesc: 'Dicas e recomendações para suas pedaladas.',
  trailheads: 'Pontos de Encontro',
  trailheadsDesc: 'Mapa com todos os pontos de encontro do Rebas.',
  howToParticipate: 'Como participar',
  howToParticipateDesc: 'Tudo que você precisa saber para participar das pedaladas do grupo.',
  about: 'Sobre',
  aboutDesc: 'Sobre o Rebas do Cerrado e nossa missão.',
  contactAndCoordination: 'Contato e coordenação',
  contactAndCoordinationDesc: 'Entre em contato com os organizadores.',
  responsibilityTerms: 'Termo de Responsabilidade',
  responsibilityTermsDesc:
    'Como existem riscos envolvidos no mountain bike, leia nosso Termo de Responsabilidade antes de pedalar conosco.',
  store: 'Loja',
  storeDesc: 'Loja online do Rebas do Cerrado.',

  // Trail detail
  trail: 'Trilha',
  trailNotFound: 'Trilha não encontrada',

  // Trail stats
  distance: 'Distância',
  climb: 'Altimetria',
  start: 'Início',
  eta: 'Duração',
  elevationProfile: 'Perfil de elevação',

  // Trail actions
  navigateToTrailhead: 'Navegar para trilha',
  openOnWikiloc: 'Abrir no Wikiloc',
  downloadGpx: 'Baixar GPX',
  visitWebsite: 'Visite o site do Rebas',
  copyLink: 'Copiar link',

  // Ride list item
  navigate: 'Navegar',

  // Query state
  couldNotLoadData: 'Não foi possível carregar os dados',
  tryAgain: 'Tentar novamente',

  // Trail photo
  noPhoto: 'Sem foto',
  photoOf: 'Foto de {{name}}',

  // Config required
  sanityNotConfigured: 'Sanity não configurado',
  sanityConfigHint:
    'Copie apps/mobile/.env.example para .env e defina EXPO_PUBLIC_SANITY_PROJECT_ID com o ID do seu projeto Sanity.',

  // Not found
  pageNotFound: 'Página não encontrada',
  screenDoesNotExist: 'Esta tela não existe.',
  goToHomeScreen: 'Voltar para a tela inicial',

  // More detail (contact form)
  name: 'Nome',
  email: 'E-mail',
  message: 'Mensagem',
  sendMessage: 'Enviar mensagem',
  contactThankYou: 'Obrigado pelo seu contato. Daremos um retorno o mais breve possível.',

  // Alerts
  error: 'Erro',
  couldNotOpenGoogleMaps: 'Não foi possível abrir o Google Maps.',
  couldNotOpenWikiloc: 'Não foi possível abrir o Wikiloc.',
  gpxUnavailable: 'GPX indisponível',
  noGpxFile: 'Nenhum arquivo GPX enviado para esta trilha ainda.',
  couldNotDownloadGpx: 'Não foi possível baixar o arquivo GPX.',
  couldNotCopyLink: 'Não foi possível copiar o link.',
  linkCopied: 'Link copiado',

  // Difficulty labels
  difficultyEasy: 'Fácil',
  difficultyEasyMedium: 'Fácil / Média',
  difficultyMedium: 'Média',
  difficultyMediumHard: 'Média / Difícil',
  difficultyHard: 'Difícil',
  difficultyExtreme: 'Desafiando Limites',
  difficultyFilterHint: 'selecione uma dificuldade para ir às suas trilhas',

  // Meta
  metaDescription: 'Rebas do Cerrado — pedaladas de mountain bike aos domingos.',
};

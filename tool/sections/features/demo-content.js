const assemblyLabels = {
  en: {
    shortlistLink: 'Explore the tender shortlist →',
    kicker: 'Smartbot workspace', title: 'Build the bid', accent: 'around the brief.',
    intro: 'Choose a tender scenario. Smartbot brings together the buyer’s criteria and the documents you can use to answer them.',
    ict: 'IT support', solar: 'Solar installation', security: 'Security services',
    chooser: 'Tender scenario', caption: 'Bid assembly', sample: 'Interactive demo',
    sources: 'Sources', criteria: 'Tender brief', profile: 'Company library', evidence: 'Supporting evidence',
    output: 'Bid package', manifest: 'View package contents', preparing: 'Matching the selected criteria…',
    idle: 'Choose a scenario to assemble the package.', ready: 'Draft ready for review',
    review: 'The bid stays with you for review and submission.',
  },
  ru: {
    shortlistLink: 'Посмотреть подходящие тендеры →',
    kicker: 'Рабочее пространство Smartbot', title: 'Соберите пакет', accent: 'по требованиям.',
    intro: 'Выберите сценарий закупки. Smartbot сопоставит критерии заказчика с документами, которые помогут на них ответить.',
    ict: 'ИТ-поддержка', solar: 'Солнечные установки', security: 'Охранные услуги',
    chooser: 'Сценарий закупки', caption: 'Сборка заявки', sample: 'Интерактивное демо',
    sources: 'Источники', criteria: 'Документы закупки', profile: 'Библиотека компании', evidence: 'Подтверждения',
    output: 'Пакет заявки', manifest: 'Посмотреть состав пакета', preparing: 'Сопоставляем выбранные критерии…',
    idle: 'Выберите сценарий, чтобы собрать пакет.', ready: 'Черновик готов к проверке',
    review: 'Вы проверяете и подаёте заявку самостоятельно.',
  },
};

const assemblyScenarios = {
  ict: {
    en: {
      name: 'IT support package',
      inputs: ['Support hours and SLA', 'Service desk methodology', 'Comparable contract references'],
      files: ['Requirements and SLA checklist', 'Technical response and support plan', 'Reference letters'],
    },
    ru: {
      name: 'Пакет по ИТ-поддержке',
      inputs: ['Часы поддержки и SLA', 'Методика работы службы поддержки', 'Отзывы по сопоставимым контрактам'],
      files: ['Чек-лист требований и SLA', 'Технический ответ и план поддержки', 'Рекомендательные письма'],
    },
  },
  solar: {
    en: {
      name: 'Solar installation package',
      inputs: ['Capacity and electrical requirements', 'Installation and maintenance plan', 'Electrical registration and case studies'],
      files: ['Technical requirements checklist', 'Installation and maintenance proposal', 'Registration evidence and project references'],
    },
    ru: {
      name: 'Пакет по солнечным установкам',
      inputs: ['Мощность и требования к электромонтажу', 'План установки и обслуживания', 'Допуск и выполненные проекты'],
      files: ['Чек-лист технических требований', 'План монтажа и обслуживания', 'Подтверждение допуска и примеры проектов'],
    },
  },
  security: {
    en: {
      name: 'Security services package',
      inputs: ['Site coverage and staffing', 'Shift roster and incident plan', 'PSIRA registration records'],
      files: ['Coverage and staffing checklist', 'Guarding operations and shift plan', 'Registration evidence'],
    },
    ru: {
      name: 'Пакет по охранным услугам',
      inputs: ['Покрытие объектов и состав смен', 'График смен и реагирование', 'Данные регистрации PSIRA'],
      files: ['Чек-лист покрытия и состава смен', 'План охраны и график смен', 'Подтверждения регистрации'],
    },
  },
};

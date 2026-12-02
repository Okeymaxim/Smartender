const shortlistCopy = {
  en: {
    shortlistKicker: 'Tender intelligence', shortlistStart: 'Know what’s', shortlistEnd: 'worth a bid.',
    shortlistIntro: 'See why a tender fits your business and what you need to verify before committing to a bid.',
    demo: 'Illustrative demo', scenario: 'Search scenario', ict: 'IT support', solar: 'Solar installations', security: 'Security services',
    matches: 'Ranked matches', brief: 'Tender briefing', closes: 'Closes', sampleOpen: 'Open in demo',
    fit: 'Profile match', estimate: 'Illustrative chance of success', reason: 'Why it fits', condition: 'What to check before bidding',
    requirement: 'How to read the scores and verify the source', estimateNote: 'The match reflects how closely the work fits the profile. The separate success estimate considers the evaluation criteria, team and past work and may change as evidence is added.',
    demoSource: 'This notice, its deadline and scores are demonstration data. Use the official portal for live notices and original documents.',
    backWorkspace: '↑ Back to Smartbot', official: 'Browse official tenders ↗',
    selected: 'Briefing selected',
  },
  ru: {
    shortlistKicker: 'Анализ тендеров', shortlistStart: 'Решите, куда', shortlistEnd: 'стоит податься.',
    shortlistIntro: 'Узнайте, почему закупка подходит вашей компании и что нужно проверить перед подачей заявки.',
    demo: 'Демонстрационные данные', scenario: 'Сценарий поиска', ict: 'ИТ-поддержка', solar: 'Солнечные установки', security: 'Охранные услуги',
    matches: 'Результаты по релевантности', brief: 'Сводка по тендеру', closes: 'До', sampleOpen: 'Открыт в демо',
    fit: 'Соответствие профилю', estimate: 'Демо-оценка шанса успеха', reason: 'Почему подходит', condition: 'Что проверить перед подачей',
    requirement: 'Как читать оценки и проверять источник', estimateNote: 'Балл показывает, насколько работа подходит профилю. Отдельная оценка шанса учитывает критерии закупки, команду и опыт. Она может измениться после добавления подтверждений.',
    demoSource: 'Это демонстрационное объявление. Дата и оценки условные. Актуальные объявления и оригиналы документов доступны на официальном портале.',
    backWorkspace: '↑ Назад к Smartbot', official: 'Посмотреть официальные тендеры ↗',
    selected: 'Открыта сводка',
  },
};
const buyerNames = {
  'Provincial department': 'Департамент провинции', 'Municipal agency': 'Муниципальное агентство',
  'Public entity': 'Государственная организация', 'Public college': 'Государственный колледж',
  'Municipal department': 'Муниципальный департамент', 'Public university': 'Государственный университет', 'Public utility': 'Коммунальная служба',
};
const regionNames = {
  Gauteng: 'Гаутенг', 'Western Cape': 'Западно-Капская провинция', 'KwaZulu-Natal': 'Квазулу-Натал',
  'Northern Cape': 'Северо-Капская провинция', Limpopo: 'Лимпопо', 'Eastern Cape': 'Восточно-Капская провинция',
};


const shortlistData = {
  ict: [
    {"id": "DEMO-ICT-01", "title": {"en": "Managed ICT support services", "ru": "Управляемая ИТ-поддержка"}, "buyer": "Provincial department", "region": "Gauteng", "method": "RFP", "score": 9.4, "estimate": 64, "closing": "2027-02-12", "reason": {"en": "Help desk, network support and Gauteng coverage match the supplier profile.", "ru": "Служба поддержки, обслуживание сетей и работа в Гаутенге совпадают с профилем."}, "condition": {"en": "Provide two reference letters for comparable support contracts.", "ru": "Приложить два отзыва по сопоставимым контрактам на поддержку."}},
    {"id": "DEMO-ICT-02", "title": {"en": "End-user computing support", "ru": "Поддержка рабочих мест"}, "buyer": "Municipal agency", "region": "Eastern Cape", "method": "RFP", "score": 8.7, "estimate": 56, "closing": "2027-02-15", "reason": {"en": "Endpoint management and user support match the team’s service offering.", "ru": "Управление устройствами и поддержка пользователей совпадают с услугами команды."}, "condition": {"en": "Show capacity to support the specified number of devices.", "ru": "Подтвердить возможность обслуживать указанное число устройств."}},
    {"id": "DEMO-ICT-03", "title": {"en": "On-site service desk", "ru": "Выездная служба поддержки"}, "buyer": "Public college", "region": "Western Cape", "method": "RFQ", "score": 7.6, "estimate": 45, "closing": "2027-02-18", "reason": {"en": "On-site help desk work matches the team’s experience.", "ru": "У команды есть опыт выездной службы поддержки."}, "condition": {"en": "Confirm on-site staffing for the hours listed in the RFQ.", "ru": "Подтвердить наличие специалистов на часы, указанные в RFQ."}},
    {"id": "DEMO-ICT-04", "title": {"en": "Workstation lifecycle support", "ru": "Обслуживание рабочих станций"}, "buyer": "Municipal department", "region": "KwaZulu-Natal", "method": "RFP", "score": 7.3, "estimate": 39, "closing": "2027-02-21", "reason": {"en": "Device provisioning and maintenance match the supplier’s managed services.", "ru": "Развёртывание и обслуживание устройств совпадают с услугами поставщика."}, "condition": {"en": "Attach a plan for replacing equipment within the required turnaround.", "ru": "Приложить план замены оборудования в установленные сроки."}},
  ],
  solar: [
    {"id": "DEMO-SOLAR-01", "title": {"en": "Rooftop solar for public buildings", "ru": "Солнечные панели для общественных зданий"}, "buyer": "Municipal department", "region": "Western Cape", "method": "RFB", "score": 9.5, "estimate": 67, "closing": "2027-02-13", "reason": {"en": "Rooftop PV installation and Western Cape coverage align with the supplier profile.", "ru": "Монтаж панелей на крыше и работа в Западно-Капской провинции совпадают с профилем."}, "condition": {"en": "Provide proof of comparable rooftop installations and the required electrical registration.", "ru": "Подтвердить опыт сопоставимых установок и требуемый допуск к электромонтажу."}},
    {"id": "DEMO-SOLAR-02", "title": {"en": "Solar PV installation at depots", "ru": "Установка солнечных панелей в депо"}, "buyer": "Public entity", "region": "Northern Cape", "method": "RFP", "score": 8.8, "estimate": 59, "closing": "2027-02-16", "reason": {"en": "Commercial PV installation fits the team’s portfolio.", "ru": "У команды есть опыт коммерческих солнечных установок."}, "condition": {"en": "Confirm that the team can meet the specified shutdown windows.", "ru": "Подтвердить возможность работать в указанные окна отключения."}},
    {"id": "DEMO-SOLAR-03", "title": {"en": "Campus solar and monitoring", "ru": "Солнечная установка и мониторинг кампуса"}, "buyer": "Public university", "region": "KwaZulu-Natal", "method": "RFP", "score": 8.3, "estimate": 53, "closing": "2027-02-19", "reason": {"en": "PV installation and monitoring match the supplier’s service offering.", "ru": "Монтаж и мониторинг соответствуют услугам команды."}, "condition": {"en": "Provide a sample monitoring and maintenance plan.", "ru": "Приложить пример плана мониторинга и обслуживания."}},
    {"id": "DEMO-SOLAR-04", "title": {"en": "Municipal PV retrofit", "ru": "Модернизация муниципальных солнечных установок"}, "buyer": "Municipal agency", "region": "Gauteng", "method": "RFQ", "score": 8.0, "estimate": 47, "closing": "2027-02-22", "reason": {"en": "Retrofit work fits the supplier’s electrical capability.", "ru": "У команды есть навыки для модернизации установок."}, "condition": {"en": "Check the compatibility of the existing inverters before pricing.", "ru": "Проверить совместимость имеющихся инверторов перед расчётом цены."}},
    {"id": "DEMO-SOLAR-05", "title": {"en": "Solar plant design and commissioning", "ru": "Проектирование и запуск солнечной станции"}, "buyer": "Public utility", "region": "Eastern Cape", "method": "RFB", "score": 7.5, "estimate": 43, "closing": "2027-02-25", "reason": {"en": "Commissioning experience matches part of the scope.", "ru": "Опыт ввода в эксплуатацию соответствует части задания."}, "condition": {"en": "Confirm capacity for the design scope and commissioning tests.", "ru": "Подтвердить ресурсы на проектирование и пусковые испытания."}},
  ],
  security: [
    {"id": "DEMO-SECURITY-01", "title": {"en": "24-hour guarding at municipal sites", "ru": "Круглосуточная охрана муниципальных объектов"}, "buyer": "Municipal department", "region": "KwaZulu-Natal", "method": "RFP", "score": 9.6, "estimate": 66, "closing": "2027-02-14", "reason": {"en": "Round-the-clock guarding and local coverage match the operating profile.", "ru": "Круглосуточная охрана и покрытие региона совпадают с профилем компании."}, "condition": {"en": "Verify that the required PSIRA registrations are current.", "ru": "Проверить актуальность требуемых регистраций PSIRA."}},
    {"id": "DEMO-SECURITY-02", "title": {"en": "Security for public health facilities", "ru": "Охрана государственных медицинских учреждений"}, "buyer": "Provincial department", "region": "Limpopo", "method": "RFB", "score": 8.9, "estimate": 58, "closing": "2027-02-17", "reason": {"en": "The supplier’s guarding teams match the daytime and overnight shifts.", "ru": "Команды поставщика подходят для дневных и ночных смен."}, "condition": {"en": "Confirm trained relief staff for all listed sites.", "ru": "Подтвердить наличие подготовленной подмены на всех объектах."}},
    {"id": "DEMO-SECURITY-03", "title": {"en": "Guarding and access control", "ru": "Охрана и контроль доступа"}, "buyer": "Public entity", "region": "Western Cape", "method": "RFP", "score": 8.4, "estimate": 49, "closing": "2027-02-20", "reason": {"en": "Access control is already part of the supplier’s services.", "ru": "Контроль доступа уже входит в услуги поставщика."}, "condition": {"en": "Provide a sample access log and incident response procedure.", "ru": "Приложить пример журнала доступа и порядок реагирования на инциденты."}},
    {"id": "DEMO-SECURITY-04", "title": {"en": "Campus security services", "ru": "Охрана кампуса"}, "buyer": "Public college", "region": "Eastern Cape", "method": "RFB", "score": 7.9, "estimate": 44, "closing": "2027-02-23", "reason": {"en": "Public-site guarding matches the supplier’s operating experience.", "ru": "У поставщика есть опыт охраны общественных объектов."}, "condition": {"en": "Check the required response times and campus coverage.", "ru": "Проверить требования к времени реагирования и охвату кампуса."}},
    {"id": "DEMO-SECURITY-05", "title": {"en": "Depot patrol and guarding", "ru": "Патрулирование и охрана депо"}, "buyer": "Municipal agency", "region": "Northern Cape", "method": "RFQ", "score": 7.5, "estimate": 38, "closing": "2027-02-26", "reason": {"en": "Mobile patrols match the supplier’s field capability.", "ru": "Мобильное патрулирование соответствует возможностям выездных групп."}, "condition": {"en": "Confirm vehicle availability for all required shifts.", "ru": "Подтвердить наличие транспорта для всех требуемых смен."}},
  ],
};

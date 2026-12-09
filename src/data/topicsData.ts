export const GDRIVE_ROOT_FOLDER_URL =
  "https://drive.google.com/drive/folders/1Ii3VZpMICdR4g6BuQdGikD9-y93rtLTo";

export type TopicSeriesCategory =
  | "Kultura ng Pilipinas"
  | "Kasaysayan ng Pilipinas"
  | "Mga Henyo ng Pilipinas"
  | "Mga Alamat"
  | "Channel Intro";

export const TOPIC_SERIES_LIST: TopicSeriesCategory[] = [
  "Kultura ng Pilipinas",
  "Kasaysayan ng Pilipinas",
  "Mga Henyo ng Pilipinas",
  "Mga Alamat",
  "Channel Intro",
];

export type TopicProductionStatus =
  | "idea"
  | "scripted"
  | "voiced"
  | "rendered"
  | "published";

export const TOPIC_STATUS_OPTIONS: {
  value: TopicProductionStatus;
  label: string;
}[] = [
  { value: "idea", label: "Idea" },
  { value: "scripted", label: "Scripted" },
  { value: "voiced", label: "Voiced" },
  { value: "rendered", label: "Rendered" },
  { value: "published", label: "Published" },
];

export interface StudioTopicItem {
  id: string;
  title: string;
  series: TopicSeriesCategory;
  durationLabel: string;
  voiceFile: string;
  status: TopicProductionStatus;
  gdriveBackedUp: boolean;
  gdriveUrl: string;
  notes: string;
  isSeeded?: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export const SEEDED_TOPICS: StudioTopicItem[] = [
  {
    id: "alamat-ng-kasal-ng-mga-tikbalang",
    title: "Ang Alamat ng Kasal ng mga Tikbalang",
    series: "Mga Alamat",
    durationLabel: "84s",
    voiceFile: "Kinakasal_na_tikbalang.mp3",
    status: "rendered",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "Pending GDrive upload",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-09T23:58:12+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "bakit-24-senador",
    title: "Bakit 24 Lang ang Senador ng Pilipinas?",
    series: "Kasaysayan ng Pilipinas",
    durationLabel: "83s",
    voiceFile: "Senador.mp3",
    status: "rendered",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "Pending GDrive upload (1987 Constitution)",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-09T23:12:12+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "bakit-may-tali-sa-ilong-ang-kalabaw",
    title: "Bakit May Tali sa Ilong ang Kalabaw?",
    series: "Kultura ng Pilipinas",
    durationLabel: "79s",
    voiceFile: "Kalabaw.mp3",
    status: "rendered",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "Pending GDrive upload",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-09T23:06:13+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "alamat-ng-niyog",
    title: "Ang Alamat ng Niyog",
    series: "Mga Alamat",
    durationLabel: "96s",
    voiceFile: "Alamat_ng_Niyog.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/12FhYLPouF4Z4ueYAcgOER5JEyMv3JddR",
    notes: "10-scene folklore short",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-09T00:56:31+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "bagong-taon-sa-pilipinas",
    title: "Bakit Nga Ba Nagpapaputok Tuwing New Year?",
    series: "Kultura ng Pilipinas",
    durationLabel: "90s",
    voiceFile: "New_Year.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1CmfLtHcy1ccC-_li3KaGYxJRA99zEgAt",
    notes: "Media Noche traditions & safe celebration",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T20:51:30+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "pasko-sa-pilipinas",
    title: "Bakit September Pa Lang, Pasko Na sa Pilipinas?",
    series: "Kultura ng Pilipinas",
    durationLabel: "77s",
    voiceFile: "Pasko.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/10fbFJwrNLa0yv8sZXZcIJ9OsQyFww8BW",
    notes: "Ber-months & Noche Buena documentary",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T20:17:33+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "taguig-history",
    title: "Taguig: Mula Bayang Makasaysayan Hanggang BGC",
    series: "Kasaysayan ng Pilipinas",
    durationLabel: "96s",
    voiceFile: "Taguig.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1d21nsoFAvch-eTyVJUueHDvRjquUMwAv",
    notes: "1587 pueblo to modern BGC map",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T20:14:08+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "arturo-alcaraz",
    title: "Arturo Alcaraz: Geothermal Energy",
    series: "Mga Henyo ng Pilipinas",
    durationLabel: "37s",
    voiceFile: "Arturo Alcaraz.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1Kad-UkyrZoeDg025nUTGioPId34oDPHO",
    notes: "Tiwi, Albay 1967 geothermal demo",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T16:42:29+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "diosdado-banatao",
    title: 'Diosdado "Dado" Banatao',
    series: "Mga Henyo ng Pilipinas",
    durationLabel: "60s",
    voiceFile: "Diosdado Banatao.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1h5XzCIRVj9QtZodzaqQHmnwKwMb7x3OB",
    notes: "PC chipset & Silicon Valley pioneer",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T15:39:51+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "dr-fe-del-mundo",
    title: "Dr. Fe del Mundo",
    series: "Mga Henyo ng Pilipinas",
    durationLabel: "86s",
    voiceFile: "Dr. Fe del Mundo.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1yVXvi8UQUa7n664awCQ54_sUdgab1Y8e",
    notes: "Verified 15/15 files backed up",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T15:29:41+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "system-shapers-juan-intro",
    title: "Kilalanin si Juan! (Official Channel Intro)",
    series: "Channel Intro",
    durationLabel: "40s",
    voiceFile: "system_shapers_juan_broadcaster.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/1-tRS1tVtdpxX42vFoNdCpy82w3inRgrC",
    notes: "Verified 23/23 files backed up",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-08T00:50:54+08:00"),
    updatedAtMs: 0,
  },
  {
    id: "alamat-ng-pinya",
    title: "Alamat ng Pinya",
    series: "Mga Alamat",
    durationLabel: "15s",
    voiceFile: "alamat_ng_pinya.mp3",
    status: "rendered",
    gdriveBackedUp: true,
    gdriveUrl:
      "https://drive.google.com/drive/folders/14WI36FfQLy1OzWrtlsL9-BHlMH9psOLe",
    notes: "Verified 16/16 files backed up",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-07T23:58:41+08:00"),
    updatedAtMs: 0,
  },
];

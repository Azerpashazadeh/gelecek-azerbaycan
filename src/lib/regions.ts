import { Region } from "@/types/citizen";

export const AZERBAIJAN_REGIONS: Region[] = [
  {
    id: "baki",
    name: "Bakı",
    subtitle: "Paytaxt · Mərkəzi Xəzinə və Liman",
    x: 78,
    y: 51,
    baseCitizens: 4120,
    avgRentAZN: 650,
    highlight: "Mərkəzi Büdcə Binası, Xəzər Sahili, Sürət Qatarı Baş Stansiyası",
  },
  {
    id: "gence",
    name: "Gəncə",
    subtitle: "Qərb Mərkəzi · Sənaye və Mədəniyyət",
    x: 33,
    y: 44,
    baseCitizens: 1680,
    avgRentAZN: 380,
    highlight: "Nizami Parkı, Qərb Texnologiya Mərkəzi, Sürət Qatarı Qovşağı",
  },
  {
    id: "sumqayit",
    name: "Sumqayıt",
    subtitle: "Yaşıl Sənaye və Gənclər Şəhəri",
    x: 73,
    y: 44,
    baseCitizens: 1140,
    avgRentAZN: 450,
    highlight: "Təmiz Enerji Parkı, Xəzər Bulvarı",
  },
  {
    id: "seki",
    name: "Şəki",
    subtitle: "Tarixi İpək Yolu və Turizm",
    x: 43,
    y: 26,
    baseCitizens: 620,
    avgRentAZN: 300,
    highlight: "Xan Sarayı, Sənətkarlıq Məhəlləsi",
  },
  {
    id: "lenkeran",
    name: "Lənkəran",
    subtitle: "Cənub · Kənd Təsərrüfatı və Subtropik",
    x: 68,
    y: 84,
    baseCitizens: 740,
    avgRentAZN: 320,
    highlight: "Çay Plantasiyaları, Hirkan Ekoparkı",
  },
  {
    id: "quba",
    name: "Quba",
    subtitle: "Şimal · Dağ Turizmi və Bağçılıq",
    x: 62,
    y: 22,
    baseCitizens: 530,
    avgRentAZN: 310,
    highlight: "Şahdağ İstiqaməti, Ekoloji Kənd Təsərrüfatı",
  },
  {
    id: "susa",
    name: "Şuşa",
    subtitle: "Qarabağ · Mədəniyyət Paytaxtı",
    x: 38,
    y: 66,
    baseCitizens: 890,
    avgRentAZN: 350,
    highlight: "Cıdır Düzü, Yeni Sosial Mənzil Məhəllələri",
  },
  {
    id: "naxcivan",
    name: "Naxçıvan",
    subtitle: "Qədim Diyar · Günəş Enerjisi Mərkəzi",
    x: 16,
    y: 74,
    baseCitizens: 710,
    avgRentAZN: 330,
    highlight: "Günəş Enerjisi Stansiyaları, Sərbəst Ticarət",
  },
  {
    id: "mingecevir",
    name: "Mingəçevir",
    subtitle: "İşıqlar Şəhəri · Kür Sahili",
    x: 44,
    y: 44,
    baseCitizens: 480,
    avgRentAZN: 300,
    highlight: "Hidroenerji və Su İdmanı Mərkəzi",
  },
  {
    id: "qebele",
    name: "Qəbələ",
    subtitle: "Təbiət, Elm və İstirahət Mərkəzi",
    x: 52,
    y: 31,
    baseCitizens: 410,
    avgRentAZN: 320,
    highlight: "Dağ Kurortları, Rəqəmsal Kampus",
  },
];

export function getRegionById(id: string): Region {
  return (
    AZERBAIJAN_REGIONS.find((r) => r.id === id) ?? AZERBAIJAN_REGIONS[0]
  );
}

/**
 * Calculates simulated high-speed train ("Sürət Qatarı") duration in minutes
 * between two regions based on map distance.
 */
export function getTrainDurationMinutes(fromId: string, toId: string): number {
  if (fromId === toId) return 0;
  const a = getRegionById(fromId);
  const b = getRegionById(toId);
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(25, Math.round(dist * 2.6));
}

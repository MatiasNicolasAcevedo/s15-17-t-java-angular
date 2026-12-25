import type { IconType } from "react-icons";
import {
  LuAccessibility, LuBike, LuCar, LuCoffee, LuLock, LuMonitor, LuPhone, LuPresentation, LuPrinter, LuTrees, LuVolumeX, LuWifi,
} from "react-icons/lu";
import type { Amenity } from "../types/Space";

export const AMENITIES: Record<Amenity, { label: string; icon: IconType }> = {
  WIFI: { label: "Wifi", icon: LuWifi },
  COFFEE: { label: "Café incluido", icon: LuCoffee },
  MEETING_ROOM: { label: "Sala de reunión", icon: LuPresentation },
  PHONE_BOOTH: { label: "Cabina para llamadas", icon: LuPhone },
  QUIET_ZONE: { label: "Zona de silencio", icon: LuVolumeX },
  MONITORS: { label: "Monitores", icon: LuMonitor },
  PRINTER: { label: "Impresora", icon: LuPrinter },
  LOCKERS: { label: "Casilleros", icon: LuLock },
  PATIO: { label: "Patio o terraza", icon: LuTrees },
  BIKE_RACK: { label: "Bicicletero", icon: LuBike },
  PARKING: { label: "Estacionamiento", icon: LuCar },
  ACCESSIBLE: { label: "Accesible", icon: LuAccessibility },
};

import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { button } from "../../components/buttonStyles";
import Field, { control, FieldFrame } from "../../components/Field";
import Notice from "../../components/Notice";
import { AMENITIES } from "../../lib/amenities";
import { noteProps } from "../../lib/field";
import { DAY_NAMES, formatTime } from "../../lib/format";
import { ApiError } from "../../services/http";
import type { SpaceData } from "../../types/Admin";
import type { Amenity, Space, WeekDay } from "../../types/Space";

interface Fields {
  name: string;
  city: string;
  address: string;
  description: string;
  hourlyPrice: string;
  capacity: string;
  openDays: WeekDay[];
  openingTime: string;
  closingTime: string;
  amenities: Amenity[];
}

const NEW: Fields = {
  name: "",
  city: "",
  address: "",
  description: "",
  hourlyPrice: "",
  capacity: "",
  openDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
  openingTime: "09:00:00",
  closingTime: "18:00:00",
  amenities: [],
};

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}:00`);

interface SpaceFormProps {
  space?: Space;
  action: string;
  /** Rejects with the ApiError that the form explains. */
  onSave: (data: SpaceData) => Promise<void>;
}

/** The rules live in the API: what it refuses shows up next to each field. */
export default function SpaceForm({ space, action, onSave }: SpaceFormProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<Fields>({
    defaultValues: space ? { ...space, hourlyPrice: String(space.hourlyPrice), capacity: String(space.capacity) } : NEW,
  });
  const { errors, isSubmitting } = formState;
  const explanation = useRef<HTMLDivElement>(null);

  // The pressed button was disabled meanwhile, and that loses the focus
  useLayoutEffect(() => {
    if (problem) explanation.current?.focus();
  }, [problem]);

  const submit = async (fields: Fields) => {
    setProblem(null);
    const number = (text: string) => (text === "" ? null : Number(text));
    // Only its own fields: what the form was filled with brings more
    const { name, city, address, description, openDays, openingTime, closingTime, amenities } = fields;
    try {
      await onSave({
        ...{ name, city, address, description, openDays, openingTime, closingTime, amenities },
        hourlyPrice: number(fields.hourlyPrice),
        capacity: number(fields.capacity),
      });
    } catch (error) {
      const known = error instanceof ApiError ? error : new ApiError(-1, "No pudimos guardar el espacio. Probá de nuevo.");
      const wrong = (Object.keys(NEW) as (keyof Fields)[]).filter((field) => known.fields[field]);
      wrong.forEach((field, i) => setError(field, { message: known.fields[field] }, { shouldFocus: i === 0 }));
      if (!wrong.length) setProblem(known.message);
    }
  };

  const description = { id: "description", error: errors.description?.message };
  const opening = { id: "openingTime", error: errors.openingTime?.message };
  const closing = { id: "closingTime", error: errors.closingTime?.message };
  const times = HALF_HOURS.map((time) => (
    <option key={time} value={time}>
      {formatTime(time)}
    </option>
  ));

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(submit)(event)} className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Field id="name" label="Nombre" maxLength={80} error={errors.name?.message} {...register("name")} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="city" label="Ciudad" maxLength={60} error={errors.city?.message} {...register("city")} />
        <Field id="address" label="Dirección" maxLength={120} error={errors.address?.message} {...register("address")} />
      </div>
      <FieldFrame label="Descripción" {...description}>
        <textarea rows={5} maxLength={1000} className={control} {...noteProps(description)} {...register("description")} />
      </FieldFrame>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          id="hourlyPrice"
          label="Precio por hora y persona, en pesos"
          type="number"
          min={1}
          step={0.01}
          inputMode="decimal"
          hint="Las reservas ya hechas conservan su precio."
          error={errors.hourlyPrice?.message}
          {...register("hourlyPrice")}
        />
        <Field id="capacity" label="Lugares" type="number" min={1} error={errors.capacity?.message} {...register("capacity")} />
      </div>
      <fieldset aria-describedby={errors.openDays && "days-error"}>
        <legend className="mb-1 font-semibold">Días que abre</legend>
        <div className="flex flex-wrap gap-x-5">
          {(Object.keys(DAY_NAMES) as WeekDay[]).map((day) => (
            <label key={day} className="flex min-h-11 cursor-pointer items-center gap-2 capitalize">
              <input type="checkbox" value={day} className="size-5 accent-forest-700" {...register("openDays")} /> {DAY_NAMES[day]}
            </label>
          ))}
        </div>
        {errors.openDays && (
          <p id="days-error" className="text-sm font-medium text-danger">
            {errors.openDays.message}
          </p>
        )}
      </fieldset>
      <div className="grid grid-cols-2 gap-6">
        <FieldFrame label="Abre a las" {...opening}>
          <select className={control} {...noteProps(opening)} {...register("openingTime")}>
            {times}
          </select>
        </FieldFrame>
        <FieldFrame label="Cierra a las" {...closing}>
          <select className={control} {...noteProps(closing)} {...register("closingTime")}>
            {times}
          </select>
        </FieldFrame>
      </div>
      <fieldset>
        <legend className="mb-1 font-semibold">Qué incluye</legend>
        <div className="grid sm:grid-cols-2">
          {(Object.keys(AMENITIES) as Amenity[]).map((amenity) => {
            const { label, icon: Icon } = AMENITIES[amenity];
            return (
              <label key={amenity} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                <input type="checkbox" value={amenity} className="size-5 accent-forest-700" {...register("amenities")} />
                <Icon aria-hidden="true" className="text-forest-700" /> {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      {problem && (
        <div ref={explanation} tabIndex={-1} className="outline-none">
          <Notice>{problem}</Notice>
        </div>
      )}
      <button className={`${button.primary} justify-self-start`} disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : action}
      </button>
    </form>
  );
}

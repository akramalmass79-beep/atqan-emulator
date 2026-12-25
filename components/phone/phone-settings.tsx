"use client";
import { useState } from "react";
import { usePhoneAction } from "@/components/phone/use-phone-action";
import { Button } from "@/components/ui/button";
import { DEFAULT_GEO, DEFAULT_LOCALE, DEFAULT_TIMEZONE, GEO_PRESETS, LOCALES, TIMEZONES } from "@/lib/shared/phone-settings";
import s from "@/components/phone/phone-settings.module.css";

/**
 * Per-phone settings the user owns: name and SIM number as Android reports them in
 * Settings > About, system language, timezone and GPS location.
 */
export function PhoneSettings({ id, displayName, defaultName, simNumber, locale, timezone, geoLat, geoLng }: {
  id: string; displayName: string | null; defaultName: string; simNumber: string | null;
  locale: string | null; timezone: string | null; geoLat: number | null; geoLng: number | null;
}) {
  const [, renameAction, renamePending] = usePhoneAction();
  const [, simAction, simPending] = usePhoneAction();
  const [, localeAction, localePending] = usePhoneAction();
  const [, timezoneAction, timezonePending] = usePhoneAction();
  const [, geoAction, geoPending] = usePhoneAction();
  const [lat, setLat] = useState(String(geoLat ?? DEFAULT_GEO.lat));
  const [lng, setLng] = useState(String(geoLng ?? DEFAULT_GEO.lng));
  const preset = GEO_PRESETS.find(city => String(city.lat) === lat && String(city.lng) === lng)?.id ?? "custom";
  return <section className={s.panel} aria-label="إعدادات الهاتف">
    <h5>إعدادات الهاتف</h5>
    <form action={renameAction} className={s.row}>
      <input type="hidden" name="operation" value="rename" />
      <input type="hidden" name="phoneId" value={id} />
      <label>
        <span>اسم الهاتف</span>
        <input name="displayName" defaultValue={displayName ?? ""} maxLength={40}
          placeholder={defaultName} autoComplete="off" />
      </label>
      <Button tiny disabled={renamePending}>{renamePending ? "جارٍ الحفظ…" : "حفظ الاسم"}</Button>
      <p className={s.hint}>يظهر هذا الاسم في «حول الجهاز» داخل Android أيضًا. اتركه فارغًا للرجوع إلى الاسم الافتراضي <span dir="ltr">{defaultName}</span>.</p>
    </form>
    <form action={simAction} className={s.row}>
      <input type="hidden" name="operation" value="simNumber" />
      <input type="hidden" name="phoneId" value={id} />
      <label>
        <span>رقم الهاتف داخل Android</span>
        <input name="simNumber" defaultValue={simNumber ?? ""} inputMode="tel" dir="ltr"
          placeholder="+9677XXXXXXXX" autoComplete="off" pattern="\+?[0-9\s()-]{7,20}" />
      </label>
      <Button tiny disabled={simPending}>{simPending ? "جارٍ الحفظ…" : "حفظ الرقم"}</Button>
      <p className={s.hint}>
        هذا الرقم الذي يراه Android والتطبيقات كرقم الشريحة في «حول الجهاز» فقط؛ لا ينشئ خطًا حقيقيًا ولا يستقبل مكالمات أو رسائل SMS.
        إن كان الهاتف يعمل فأعد تشغيل Android (إيقاف ثم تشغيل) وسيظهر الرقم الجديد دون تكرار. اتركه فارغًا للرجوع إلى الرقم الافتراضي.
      </p>
    </form>
    <form action={localeAction} className={s.row}>
      <input type="hidden" name="operation" value="locale" />
      <input type="hidden" name="phoneId" value={id} />
      <label>
        <span>لغة Android</span>
        <select name="locale" defaultValue={locale ?? DEFAULT_LOCALE}>
          {LOCALES.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <Button tiny disabled={localePending}>{localePending ? "جارٍ الحفظ…" : "حفظ اللغة"}</Button>
      <p className={s.hint}>الهواتف الجديدة تبدأ بالعربية افتراضيًا. تغيير اللغة يسري كاملًا عند إقلاع Android التالي.</p>
    </form>
    <form action={timezoneAction} className={s.row}>
      <input type="hidden" name="operation" value="timezone" />
      <input type="hidden" name="phoneId" value={id} />
      <label>
        <span>المنطقة الزمنية</span>
        <select name="timezone" defaultValue={timezone ?? DEFAULT_TIMEZONE}>
          {TIMEZONES.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <Button tiny disabled={timezonePending}>{timezonePending ? "جارٍ الحفظ…" : "حفظ المنطقة"}</Button>
    </form>
    <form action={geoAction} className={s.row}>
      <input type="hidden" name="operation" value="geo" />
      <input type="hidden" name="phoneId" value={id} />
      <label>
        <span>موقع GPS</span>
        <select value={preset} onChange={event => {
          const city = GEO_PRESETS.find(item => item.id === event.target.value);
          if (city) { setLat(String(city.lat)); setLng(String(city.lng)); }
        }}>
          {GEO_PRESETS.map(city => <option key={city.id} value={city.id}>{city.label}</option>)}
          <option value="custom">إحداثيات مخصصة</option>
        </select>
      </label>
      <Button tiny disabled={geoPending}>{geoPending ? "جارٍ الحفظ…" : "حفظ الموقع"}</Button>
      <div className={s.coords}>
        <label>
          <span>خط العرض</span>
          <input name="geoLat" value={lat} onChange={event => setLat(event.target.value)}
            inputMode="decimal" dir="ltr" required />
        </label>
        <label>
          <span>خط الطول</span>
          <input name="geoLng" value={lng} onChange={event => setLng(event.target.value)}
            inputMode="decimal" dir="ltr" required />
        </label>
      </div>
      <p className={s.hint}>
        موقع GPS والمنطقة الزمنية واللغة تتغير داخل Android فورًا على الهاتف العامل.
        لكن عنوان الإنترنت (IP) يبقى تابعًا لأقرب منطقة GitHub لجهازك — غالبًا الهند — فالمواقع التي تتحقق من IP سترى تلك المنطقة، ولا يمكن تغييرها من هنا.
      </p>
    </form>
  </section>;
}

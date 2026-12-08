import dayjs from "@calcom/dayjs";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { resolveIntlLocale } from "@calcom/lib/intlLocale";
import { Button } from "@calcom/ui/components/button";
import { ButtonGroup } from "@calcom/ui/components/buttonGroup";

import { useCalendarStore } from "@calcom/features/calendars/weeklyview/state/store";

export function SchedulerHeading() {
  const { t, i18n } = useLocale();
  const { startDate, endDate, handleDateChange } = useCalendarStore((state) => ({
    startDate: dayjs(state.startDate),
    endDate: dayjs(state.endDate),
    handleDateChange: state.handleDateChange,
  }));

  return (
    <header className="flex flex-none flex-col justify-between py-4 sm:flex-row sm:items-center">
      <h1 className="text-emphasis text-xl font-semibold">
        {new Intl.DateTimeFormat(resolveIntlLocale(i18n.language), {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).formatRange(startDate.toDate(), endDate.toDate())}
      </h1>
      <div className="flex items-center space-x-2">
        {/* TODO: Renable when we have daily/mobile support */}
        {/* <ToggleGroup
          options={[
            { label: "Daily", value: "day", disabled: false },
            { label: "Weekly", value: "week", disabled: isSm },
          ]}
          defaultValue={view === "day" ? "day" : "week"}
        /> */}

        <ButtonGroup combined>
          <Button
            StartIcon="chevron-left"
            variant="icon"
            color="secondary"
            aria-label={t("view_previous_week")}
            onClick={() => {
              handleDateChange("DECREMENT");
            }}
          />
          <Button
            StartIcon="chevron-right"
            variant="icon"
            color="secondary"
            aria-label={t("view_next_week")}
            onClick={() => {
              handleDateChange("INCREMENT");
            }}
          />
        </ButtonGroup>
      </div>
    </header>
  );
}

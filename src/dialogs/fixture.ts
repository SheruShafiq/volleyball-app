import { h } from "../dom.ts";
import { icon } from "../icons.ts";
import { track } from "../analytics.ts";
import { TEAM } from "../data.ts";
import { fixtures } from "../state.ts";
import { openDialog } from "../ui/dialog.ts";
import { toast } from "../ui/toast.ts";

export function openAddFixture() {
  openDialog({
    title: "Add a fixture",
    description: `Plan the next match for ${TEAM}.`,
    body: (close) => {
      const home = h("input", {
        type: "checkbox",
        name: "home",
        checked: true,
        // Enter would submit the form; only Space toggles a checkbox.
        onkeydown: (e) => {
          if (e instanceof KeyboardEvent && e.key === "Enter") e.preventDefault();
        },
      });
      const form = h(
        "form",
        {
          class: "form-stack",
          onsubmit: (e) => {
            e.preventDefault();
            const data = new FormData(form);
            const field = (name: string) => String(data.get(name));
            fixtures.set([
              ...fixtures.get(),
              {
                id: Date.now(),
                opponent: field("opponent").trim(),
                date: field("date"),
                time: field("time"),
                venue: field("venue").trim(),
                home: data.get("home") === "on",
              },
            ]);
            close();
            track("fixture_add");
            toast.success("Fixture added to your calendar.");
          },
        },
        h(
          "label",
          {},
          "Opponent",
          h("input", { name: "opponent", required: true, maxlength: 50, placeholder: "Team name" }),
        ),
        h(
          "div",
          { class: "form-row" },
          h(
            "label",
            {},
            "Date",
            h("input", { type: "date", name: "date", required: true, value: "2026-09-23" }),
          ),
          h(
            "label",
            {},
            "First serve",
            h("input", { type: "time", name: "time", required: true, value: "19:30" }),
          ),
        ),
        h(
          "label",
          {},
          "Venue",
          h("input", {
            name: "venue",
            required: true,
            placeholder: "Sports hall and court",
            maxlength: 100,
          }),
        ),
        h(
          "label",
          { class: "checkbox-label" },
          h("span", { class: "checkbox" }, home, icon("check", 14)),
          "Home match",
        ),
        h("button", { class: "button dark full", type: "submit" }, "Add fixture", icon("plus", 16)),
      );
      return [form];
    },
  });
}

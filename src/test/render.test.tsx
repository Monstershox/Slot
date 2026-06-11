import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "@/contexts/I18nContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { resetMockDb } from "@/integrations/supabase/client";
import Index from "@/pages/Index";

beforeEach(() => {
  localStorage.clear();
  resetMockDb();
});

function wrap(ui: React.ReactNode) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </I18nProvider>
    </ThemeProvider>
  );
}

describe("page rendering", () => {
  it("renders the home page and loads venues from the mock backend", async () => {
    render(wrap(<Index />));
    // hero subtitle from i18n proves the tree mounted
    expect(
      screen.getAllByText(/kunlik ijaraga/i).length
    ).toBeGreaterThan(0);
    // venues load asynchronously from the mock supabase client
    await waitFor(
      () => {
        expect(document.querySelectorAll("img").length).toBeGreaterThan(1);
      },
      { timeout: 4000 }
    );
  });
});

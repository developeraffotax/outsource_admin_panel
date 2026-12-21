import type { ReactNode } from "react";
import { ConfigProvider, type ThemeConfig } from "antd";
import enGB from "antd/locale/en_GB";
import "dayjs/locale/en-gb";

// Makes the few antd controls the admin still uses (the date-range picker and
// chart tooltips) match the tokens in src/index.css.
const theme: ThemeConfig = {
  token: {
    colorPrimary: "#4632da",
    colorText: "#0f1a2e",
    colorTextPlaceholder: "#98a2b3",
    colorBorder: "#c3cad5",
    borderRadius: 6,
    controlHeight: 36,
    fontFamily: "inherit",
    fontSize: 14,
  },
};

/** Wrap a page that renders antd components. UK dates: weeks start on Monday. */
export default function AntdTheme({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider theme={theme} locale={enGB}>
      {children}
    </ConfigProvider>
  );
}

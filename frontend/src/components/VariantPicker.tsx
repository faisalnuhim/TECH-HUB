import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha, type Theme } from "@mui/material/styles";
import { LayoutGroup, motion } from "framer-motion";
import { useId } from "react";
import { spring } from "../motion/tokens";
import type { ProductVariant } from "../types/Product";

// اختيار نسخة المنتج: دوائر للون، وأزرار للسعة
// كل زر يفتح صفحة المنتج الثاني. والتركيبة اللي مو موجودة تبان "غير متوفرة" وما تنضغط

interface Props {
  variants: ProductVariant[];
  // الاختيار الحالي (أو اللي ضغطه المستخدم وننتظر يوصل)
  selected: { storage: string; color: string };
  onSelect: (variant: ProductVariant) => void;
  // يتنادى لما الماوس يمر أو الزر ياخذ focus، عشان نجيب المنتج بدري
  onPreview?: (variant: ProductVariant) => void;
}

// السعة بالجيجا عشان نرتب صح: 256GB, 512GB, 1TB, 2TB
const UNITS: Record<string, number> = { MB: 1 / 1024, GB: 1, TB: 1024 };
const sizeInGB = (storage: string) => {
  const match = /([\d.]+)\s*(MB|GB|TB)/i.exec(storage);
  if (!match) return Number.POSITIVE_INFINITY; // اللي ما نفهمه يروح آخر شي
  return Number(match[1]) * (UNITS[match[2]!.toUpperCase()] ?? 1);
};

// القيم بدون تكرار، وبنفس ترتيب ظهورها
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

// حالة الخيار: موجود، خلص من المخزون، أو التركيبة مو موجودة أصلاً
type Option = {
  value: string;
  variant: ProductVariant | undefined;
  soldOut: boolean;
};

const focusRing = (t: Theme) => ({
  outline: `2px solid ${t.palette.secondary.main}`,
  outlineOffset: 2,
});

const VariantPicker = ({ variants, selected, onSelect, onPreview }: Props) => {
  const uid = useId();

  const find = (storage: string, color: string) =>
    variants.find((v) => (v.storage ?? "") === storage && (v.color ?? "") === color);

  const toOption = (value: string, variant: ProductVariant | undefined): Option => ({
    value,
    variant,
    soldOut: !!variant && variant.stock <= 0,
  });

  // اللون يتغير والسعة تبقى نفسها، والعكس
  const colors = unique(variants.map((v) => v.color ?? "")).map((color) =>
    toOption(color, find(selected.storage, color)),
  );
  const storages = unique(variants.map((v) => v.storage ?? ""))
    .sort((a, b) => sizeInGB(a) - sizeInGB(b) || a.localeCompare(b))
    .map((storage) => toOption(storage, find(storage, selected.color)));

  // الـ hex لكل لون (من أي نسخة فيها هذا اللون)
  const hexOf = (color: string) =>
    variants.find((v) => v.color === color && v.colorHex)?.colorHex ?? "";

  if (colors.length === 0 && storages.length === 0) return null;

  // الضغط: بس إذا التركيبة موجودة ومو هي الحالية
  const choose = (option: Option, isSelected: boolean) => {
    if (option.variant && !isSelected) onSelect(option.variant);
  };
  const preview = (option: Option) => {
    if (option.variant && onPreview) onPreview(option.variant);
  };

  // الكلام اللي يقراه قارئ الشاشة عن الخيار
  const describe = (option: Option, missing: string) =>
    !option.variant ? `${option.value}, not available${missing}` : option.soldOut ? `${option.value}, out of stock` : option.value;

  return (
    <LayoutGroup id={`variants-${uid}`}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mt: 3 }}>
        {/* ===== اللون ===== */}
        {colors.length > 0 && (
          <Box>
            <Typography id={`${uid}-color`} variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Color
              {selected.color && (
                <Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}>
                  {": "}
                  {selected.color}
                </Box>
              )}
            </Typography>
            <Box
              role="group"
              aria-labelledby={`${uid}-color`}
              sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}
            >
              {colors.map((option) => {
                const isSelected = option.value === selected.color;
                const unavailable = !option.variant;
                const hex = hexOf(option.value);
                return (
                  <Box
                    key={option.value}
                    component="button"
                    type="button"
                    aria-pressed={isSelected}
                    aria-disabled={unavailable || undefined}
                    aria-label={describe(option, selected.storage ? ` in ${selected.storage}` : "")}
                    title={describe(option, selected.storage ? ` in ${selected.storage}` : "")}
                    onClick={() => choose(option, isSelected)}
                    onMouseEnter={() => preview(option)}
                    onFocus={() => preview(option)}
                    sx={(t) => ({
                      position: "relative",
                      // 44px = مساحة ضغط مريحة في الجوال
                      width: 44,
                      height: 44,
                      p: 0,
                      border: 0,
                      borderRadius: "50%",
                      bgcolor: "transparent",
                      display: "grid",
                      placeItems: "center",
                      cursor: unavailable ? "not-allowed" : isSelected ? "default" : "pointer",
                      opacity: unavailable ? 0.35 : option.soldOut ? 0.5 : 1,
                      transition: "opacity 200ms ease, transform 150ms ease",
                      "&:hover .swatch": unavailable ? {} : { transform: "scale(1.08)" },
                      "&:active .swatch": unavailable ? {} : { transform: "scale(0.94)" },
                      "&:focus-visible": focusRing(t),
                      "@media (prefers-reduced-motion: reduce)": {
                        "& .swatch": { transition: "none" },
                        "&:hover .swatch, &:active .swatch": { transform: "none" },
                      },
                    })}
                  >
                    {/* الدائرة الملونة. الحد الخفيف يخلي الفاتحة تبان على الأبيض والغامقة على الأسود */}
                    <Box
                      className="swatch"
                      aria-hidden
                      sx={(t) => ({
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        // ما فيه hex: نص دائرة رمادية
                        background:
                          hex ||
                          `linear-gradient(135deg, ${t.palette.action.disabled} 50%, ${t.palette.action.hover} 50%)`,
                        boxShadow: `inset 0 0 0 1px ${alpha(t.palette.text.primary, 0.18)}`,
                        transition: "transform 150ms ease",
                        position: "relative",
                        overflow: "hidden",
                        // غير متوفر: خط مايل
                        ...(unavailable && {
                          "&::after": {
                            content: '""',
                            position: "absolute",
                            left: "50%",
                            top: -4,
                            bottom: -4,
                            width: 2,
                            bgcolor: "text.primary",
                            transform: "translateX(-50%) rotate(45deg)",
                          },
                        }),
                      })}
                    />
                    {/* الحلقة حول المختار: تنزلق للون الجديد */}
                    {isSelected && (
                      <Box
                        component={motion.span}
                        layoutId="color-ring"
                        transition={spring.soft}
                        aria-hidden
                        sx={{
                          position: "absolute",
                          inset: 2,
                          borderRadius: "50%",
                          border: 2,
                          borderColor: "secondary.main",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* ===== السعة ===== */}
        {storages.length > 0 && (
          <Box>
            <Typography id={`${uid}-storage`} variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Storage
              {selected.storage && (
                <Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}>
                  {": "}
                  {selected.storage}
                </Box>
              )}
            </Typography>
            <Box
              role="group"
              aria-labelledby={`${uid}-storage`}
              sx={{
                display: "grid",
                // في 320px يطلع زرين في الصف، وفي الكبير أربعة
                gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))",
                gap: 1,
              }}
            >
              {storages.map((option) => {
                const isSelected = option.value === selected.storage;
                const unavailable = !option.variant;
                const label = describe(option, selected.color ? ` in ${selected.color}` : "");
                return (
                  <Box
                    key={option.value}
                    component="button"
                    type="button"
                    aria-pressed={isSelected}
                    aria-disabled={unavailable || undefined}
                    aria-label={option.variant ? `${label}, ${option.variant.price} SAR` : label}
                    title={label}
                    onClick={() => choose(option, isSelected)}
                    onMouseEnter={() => preview(option)}
                    onFocus={() => preview(option)}
                    sx={(t) => ({
                      position: "relative",
                      minHeight: 56,
                      px: 1.5,
                      py: 1,
                      borderRadius: 999,
                      border: 1,
                      borderStyle: unavailable ? "dashed" : "solid",
                      borderColor: "divider",
                      bgcolor: "transparent",
                      color: "text.primary",
                      font: "inherit",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.25,
                      cursor: unavailable ? "not-allowed" : isSelected ? "default" : "pointer",
                      opacity: unavailable ? 0.45 : option.soldOut ? 0.55 : 1,
                      transition: "border-color 200ms ease, background-color 200ms ease, opacity 200ms ease, transform 150ms ease",
                      ...(!unavailable &&
                        !isSelected && {
                          "&:hover": { borderColor: "text.secondary", bgcolor: "action.hover" },
                          "&:active": { transform: "scale(0.97)" },
                        }),
                      "&:focus-visible": focusRing(t),
                      "@media (prefers-reduced-motion: reduce)": {
                        "&:active": { transform: "none" },
                      },
                    })}
                  >
                    {/* الإطار حول المختار: ينزلق للسعة الجديدة */}
                    {isSelected && (
                      <Box
                        component={motion.span}
                        layoutId="storage-ring"
                        transition={spring.soft}
                        aria-hidden
                        sx={(t) => ({
                          position: "absolute",
                          inset: -1,
                          borderRadius: 999,
                          border: 2,
                          borderColor: "secondary.main",
                          bgcolor: alpha(t.palette.secondary.main, 0.08),
                          pointerEvents: "none",
                        })}
                      />
                    )}
                    <Box component="span" aria-hidden sx={{ position: "relative", fontWeight: 700, lineHeight: 1.2 }}>
                      {option.value}
                    </Box>
                    <Box
                      component="span"
                      aria-hidden
                      sx={{
                        position: "relative",
                        fontSize: "0.8rem",
                        lineHeight: 1.2,
                        color: "text.secondary",
                      }}
                    >
                      {option.variant ? `${option.variant.price} SAR` : "Unavailable"}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Box>
    </LayoutGroup>
  );
};

export default VariantPicker;

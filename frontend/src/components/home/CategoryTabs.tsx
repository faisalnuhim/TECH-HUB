import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { LayoutGroup, motion } from "framer-motion";
import { brandGradient, spring } from "../../motion/tokens";

// أزرار التصنيفات: خلفية ملونة تنزلق للتصنيف المختار (layoutId)
interface Props {
  categories: string[];
  value: string;
  onChange: (c: string) => void;
}

const CategoryTabs = ({ categories, value, onChange }: Props) => (
  <LayoutGroup id="category-tabs">
    <Box
      role="group"
      aria-label="Filter by category"
      sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}
    >
      {categories.map((c) => {
        const selected = c === value;
        return (
          <ButtonBase
            key={c}
            onClick={() => onChange(c)}
            aria-pressed={selected}
            sx={{
              position: "relative",
              px: 2,
              py: 0.75,
              borderRadius: 999,
              border: 1,
              borderColor: selected ? "transparent" : "divider",
              fontWeight: 600,
              fontSize: 14,
              color: selected ? "#fff" : "text.secondary",
              transition: "color 250ms ease, border-color 250ms ease, transform 150ms ease",
              "&:hover": { color: selected ? "#fff" : "text.primary", borderColor: selected ? "transparent" : "text.secondary" },
              "&:active": { transform: "scale(0.95)" },
              "&.Mui-focusVisible": {
                outline: "2px solid",
                outlineColor: "secondary.main",
                outlineOffset: 2,
              },
            }}
          >
            {selected && (
              <Box
                component={motion.span}
                layoutId="category-pill"
                transition={spring.soft}
                sx={{
                  position: "absolute",
                  inset: -1,
                  borderRadius: 999,
                  background: brandGradient,
                  boxShadow: "0 6px 18px -6px rgba(124,58,237,0.6)",
                }}
              />
            )}
            <Box component="span" sx={{ position: "relative" }}>
              {c}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  </LayoutGroup>
);

export default CategoryTabs;

import { Box, type BoxProps } from "@mui/material";

type StitchIconProps = BoxProps & {
  name: string;
  /** 字号（px），默认 24 */
  size?: number;
  /** 为 true 时强制占位为正方形（width === height === size） */
  square?: boolean;
};

/** Material Symbols Outlined（需在 index.html 引入字体） */
export function StitchIcon({ name, sx, size = 24, square = false, ...rest }: StitchIconProps) {
  return (
    <Box
      component="span"
      className="material-symbols-outlined"
      sx={{
        fontSize: size,
        lineHeight: 1,
        userSelect: "none",
        ...(square
          ? {
              width: size,
              height: size,
              minWidth: size,
              minHeight: size,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }
          : {
              display: "inline-block",
            }),
        ...sx,
      }}
      {...rest}
    >
      {name}
    </Box>
  );
}

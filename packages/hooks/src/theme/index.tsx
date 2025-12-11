import { useTheme as useNextTheme } from "next-themes";
import { type Theme} from "./settings";

export function useTheme() {
    const { theme:nextTheme, setTheme:setNextTheme } = useNextTheme();

    const theme = nextTheme as Theme;

    const setTheme = (theme: Theme) => {
        setNextTheme(theme);
    }

    return  {
        theme,
        setTheme,
    }
}

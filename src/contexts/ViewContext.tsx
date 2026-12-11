import {
	createContext,
	Dispatch,
	SetStateAction,
	useContext,
	useEffect
} from "react";
import { useLocation } from "react-router-dom";

interface ViewContextType {
	condensed: boolean;
	setCondensed: Dispatch<SetStateAction<boolean>>;
}

const ViewContext = createContext<ViewContextType | undefined>({
	condensed: false,
	setCondensed: () => {}
});

export const ViewContextProvider: React.FC<{
	children: React.ReactNode;
	condensed: boolean;
	setCondensed: Dispatch<SetStateAction<boolean>>;
}> = ({ children, condensed, setCondensed }) => {
	const location = useLocation();

	useEffect(() => {
		if (
			location.pathname !== "/ladder" &&
			location.pathname !== "/scoreboard"
		) {
			setCondensed(false);
		}

		window.scrollTo({ top: 0, behavior: "smooth" });
	}, [location.pathname, setCondensed]);

	return (
		<ViewContext.Provider value={{ condensed, setCondensed }}>
			{children}
		</ViewContext.Provider>
	);
};

export const useViewContext = (): ViewContextType => {
	const context = useContext(ViewContext);
	if (!context) {
		throw new Error("useViewContext must be used within a ViewContextProvider");
	}
	return context;
};

import { createContext, Dispatch, SetStateAction, useContext } from "react";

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

import { render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { useLadder } from "../services/ladderService";
import { Ladder } from "../types/LadderType";
import LadderRow from "./LadderRow";

jest.mock("../services/ladderService");
const mockUseLadder = jest.mocked(useLadder);

jest.mock("react-router-dom", () => ({
	...(jest.requireActual("react-router-dom") as object),
	useSearchParams: () => [
		new URLSearchParams(
			"ladder=123&roundName=Championship&roundIndex=0&room=1"
		)
	]
}));

describe("LadderRow", () => {
	test("displays a room from the selected post-prelim round", () => {
		const ladder = new Ladder({
			id: "123",
			draw: 0,
			name: "My Ladder",
			rounds: 1,
			type: 0,
			teams: { A: "Alpha", B: "Beta" }
		});
		ladder.postPrelimRounds = [
			{
				name: "Championship",
				rooms: ["Room Blue", "Room Red"],
				matches: [
					{ teams: [{ team: "Alpha", score: 50 }] },
					{ teams: [{ team: "Beta", score: 25 }] }
				]
			}
		];
		mockUseLadder.mockReturnValue({
			ladder,
			updateLadder: jest.fn(),
			isLadderLoading: false
		});

		render(
			<HashRouter>
				<LadderRow />
			</HashRouter>
		);

		expect(screen.getAllByText("Room Red")).toHaveLength(2);
		expect(screen.getByRole("columnheader", { name: "Championship" })).toBeInTheDocument();
		expect(screen.getByText("Beta")).toBeInTheDocument();
		expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
	});
});
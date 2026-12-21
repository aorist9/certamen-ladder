import { render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import RoomLinkCell from "./RoomLinkCell";

const renderRoomLink = (props: {
	divisionIdx?: number;
	postPrelimRound?: string;
	postPrelimRoundIndex?: number;
	roomIdx: number;
}) =>
	render(
		<HashRouter>
			<table>
				<tbody>
					<tr>
						<RoomLinkCell
							ladderId="ladder-1"
							publicLadderId="public-1"
							scoreSheetIds={[]}
							{...props}
						/>
					</tr>
				</tbody>
			</table>
		</HashRouter>
	);

describe("RoomLinkCell", () => {
	test("preserves division index zero in the room link", () => {
		renderRoomLink({ divisionIdx: 0, roomIdx: 2 });

		expect(screen.getByRole("link")).toHaveAttribute(
			"href",
			"#/ladder-row?ladder=ladder-1&division=0&room=2"
		);
	});

	test("includes post-prelim name and round index separately from room index", () => {
		renderRoomLink({
			postPrelimRound: "Championship Round",
			postPrelimRoundIndex: 1,
			roomIdx: 2
		});

		expect(screen.getByRole("link")).toHaveAttribute(
			"href",
			"#/ladder-row?ladder=ladder-1&roundName=Championship+Round&roundIndex=1&room=2"
		);
	});
});

import {
	act,
	fireEvent,
	render,
	screen,
	waitFor
} from "@testing-library/react";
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

	test("emails a public link with post-prelim round parameters", async () => {
		const fetchSpy = jest
			.spyOn(window, "fetch")
			.mockResolvedValue({ status: 204 } as any);
		renderRoomLink({
			postPrelimRound: "Championship Round",
			postPrelimRoundIndex: 1,
			roomIdx: 2
		});

		fireEvent.change(screen.getByLabelText("Scorekeeper's Email"), {
			target: { value: "scorer@example.com" }
		});
		await act(async () => {
			fireEvent.click(
				screen.getByRole("button", {
					name: "Email Scoresheets and passwords"
				})
			);
			await waitFor(() => expect(fetchSpy).toHaveBeenCalled());
		});

		const requestBody = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
		expect(requestBody.roomLink).toBe(
			"http://localhost:3030/#/ladder-row?publicLadderId=public-1&roundName=Championship+Round&roundIndex=1&room=2"
		);
		expect(requestBody.roomLink).not.toContain("ladder=ladder-1");
		fetchSpy.mockRestore();
	});
});

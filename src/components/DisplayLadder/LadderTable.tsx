import { ChangeEvent, useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { MatchesV2 } from "../../types/Matches";
import { EditingStatus } from "./DisplayedLadder";
import DraggableRoomDisplay from "./DraggableRoomDisplay";
import RoomLinkCell from "./RoomLinkCell";

const determineAddScoresButtonText = (status: EditingStatus) => {
	switch (status) {
		case EditingStatus.NEW:
			return "Set Scores";
		case EditingStatus.EDITING:
			return "Save Scores";
		case EditingStatus.EDITED:
			return "Edit Scores";
	}
};

type LadderTableProps = {
	divisionIdx?: number;
	hideIfPublic: (
		elem: string | JSX.Element | JSX.Element[]
	) => string | JSX.Element | JSX.Element[];
	isSwiss: boolean;
	isSwissByPoints: boolean;
	ladderId: string;
	matches?: MatchesV2;
	pittings: MatchesV2;
	publicLadderId?: string;
	postPrelimRound?: string;
	postPrelimRoundIndex?: number;
	roomEditStatus: EditingStatus;
	rooms: string[];
	roundScoreEditStatuses: EditingStatus[];
	setPittings: (pittings: MatchesV2) => void;
	setRooms: (rooms: string[]) => void;
	setRoundScoreEditStatuses: (roundScoreEditStatuses: EditingStatus[]) => void;
	updateMatches: (matches: MatchesV2) => void;
};

const updatePittingScores = (
	pittings: any,
	i: number,
	j: number,
	k: number,
	value: number
) => {
	const newPitting = {
		teams: pittings[j][i].teams.map((team: any, idx: number) => ({
			...team,
			score: idx === k ? value : team.score || 0
		})),
		scoresheetId: pittings[j][i].scoresheetId,
		scoresheetOverridden: pittings[j][i].scoresheetOverridden
	};

	return newPitting;
};

const LadderTable = ({
	divisionIdx,
	hideIfPublic,
	isSwiss,
	isSwissByPoints,
	ladderId,
	matches,
	pittings,
	publicLadderId,
	postPrelimRound,
	postPrelimRoundIndex,
	roomEditStatus,
	rooms,
	roundScoreEditStatuses,
	setPittings,
	setRooms,
	setRoundScoreEditStatuses,
	updateMatches
}: LadderTableProps) => {
	const [draggedRound, setDraggedRound] = useState<number | undefined>();

	const onScoreChange =
		(i: number, j: number, k: number) => (e: ChangeEvent<HTMLInputElement>) => {
			const value = parseInt(e.target.value);
			const newPitting = updatePittingScores(pittings, i, j, k, value);

			const newPittings = [
				...pittings.slice(0, j),
				[...pittings[j].slice(0, i), newPitting, ...pittings[j].slice(i + 1)],
				...pittings.slice(j + 1)
			];
			updateMatches(newPittings);
			setPittings(newPittings);
		};

	return (
		<Stack spacing={1.5}>
			<TableContainer sx={{ overflowX: "hidden" }}>
				<Table sx={{ overflowX: "hidden" }}>
					<TableHead>
						<TableRow>
							{pittings.map((_, i: number) => (
								<TableCell key={i} sx={{ px: 1.25 }}>
									<Typography component="span" variant="subtitle2">
										Round {i + 1}
									</Typography>
									{(!matches ||
										matches[i].some(
											room => !room.scoresheetId || room.scoresheetOverridden
										)) &&
										hideIfPublic(
											<Button
												size="small"
												variant="outlined"
												sx={{ ml: 1.5 }}
												onClick={() => {
													setRoundScoreEditStatuses([
														...roundScoreEditStatuses.slice(0, i),
														roundScoreEditStatuses[i] === EditingStatus.EDITING
															? EditingStatus.EDITED
															: EditingStatus.EDITING,
														...roundScoreEditStatuses.slice(i + 1)
													]);
												}}
											>
												{determineAddScoresButtonText(
													roundScoreEditStatuses[i]
												)}
											</Button>
										)}
								</TableCell>
							))}
							{roomEditStatus === EditingStatus.NEW ? (
								""
							) : (
								<TableCell>Room</TableCell>
							)}
							{matches?.some(round => round.some(room => room.scoresheetId)) &&
								hideIfPublic(
									<TableCell className="hide-print">Room Link</TableCell>
								)}
						</TableRow>
					</TableHead>
					<TableBody>
						{pittings[0].map((_, i: number) => (
							<TableRow key={i}>
								{pittings.map((_, j: number) => (
									<DraggableRoomDisplay
										key={`${j}:${i}`}
										editStatus={
											pittings[j][i].scoresheetId &&
											!pittings[j][i].scoresheetOverridden
												? EditingStatus.EDITED
												: roundScoreEditStatuses[j]
										}
										isAnyRoundEditingScore={roundScoreEditStatuses.some(
											round => round === EditingStatus.EDITING
										)}
										hideIfPublic={hideIfPublic}
										isDraggedRound={draggedRound === j}
										moveRoom={(sourceIdx: number) => {
											if (sourceIdx === i) {
												return;
											}

											const newPittings: MatchesV2 = [...pittings];
											let newRound;
											if (sourceIdx < i) {
												newRound = [
													...pittings[j].slice(0, sourceIdx),
													...pittings[j].slice(sourceIdx + 1, i + 1),
													pittings[j][sourceIdx],
													...pittings[j].slice(i + 1)
												];
											} else {
												newRound = [
													...pittings[j].slice(0, i),
													pittings[j][sourceIdx],
													...pittings[j].slice(i, sourceIdx),
													...pittings[j].slice(sourceIdx + 1)
												];
											}
											newPittings[j] = newRound;
											setPittings(newPittings);
											updateMatches(newPittings);
										}}
										onScoreChange={onScoreChange}
										pitting={pittings[j][i]}
										roomNumber={i}
										roundNumber={j}
										startDrag={() => setDraggedRound(j)}
										overrideScoresheet={() => {
											const newPitting = [...pittings];
											newPitting[j][i].scoresheetOverridden = true;
											setPittings(newPitting);
											updateMatches(newPitting);
										}}
									/>
								))}
								{roomEditStatus === EditingStatus.NEW ? (
									""
								) : (
									<TableCell className="room-cell" data-testid="room">
										{roomEditStatus === EditingStatus.EDITING ? (
											<TextareaAutosize
												data-testid="room-input"
												value={rooms[i]}
												onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
													setRooms([
														...rooms.slice(0, i),
														e.target.value,
														...rooms.slice(i + 1)
													]);
												}}
												minRows={2}
											/>
										) : (
											rooms[i]
										)}
									</TableCell>
								)}
								{matches?.some(round =>
									round.some(room => room.scoresheetId)
								) &&
									hideIfPublic(
										<RoomLinkCell
											ladderId={ladderId}
											publicLadderId={publicLadderId}
											divisionIdx={divisionIdx}
											postPrelimRound={postPrelimRound}
											postPrelimRoundIndex={postPrelimRoundIndex}
											roomIdx={i}
											scoreSheetIds={
												pittings
													.map(round => round[i].scoresheetId)
													.filter(Boolean) as string[]
											}
										/>
									)}
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</Stack>
	);
};

export default LadderTable;

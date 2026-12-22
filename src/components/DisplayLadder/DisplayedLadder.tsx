import React, { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Ladder } from "../../types/LadderType";
import { MatchesV2 } from "../../types/Matches";
import pittingService from "../../services/pittingService";
import LadderTable from "./LadderTable";
import { EMPTY_QUESTIONS, LadderStyle } from "../../constants";
import { v4 as uuid } from "uuid";
import scoreSheetService from "../../services/scoreSheetService";
import ladderService from "../../services/ladderService";
import { useFeatureFlags } from "../../contexts/featureFlagsContext";
import addSwissPoints, { addSwissByPointsPoints } from "./addSwissPoints";
import UseScoreSheetsButton from "./UseScoreSheetsButton";
import { LETTERS, RoundStatus } from "../../types/Round";

type DisplayedLadderProps = {
	source: DisplayedLadderSource;
	hideIfPublic: (
		elem: string | JSX.Element | JSX.Element[]
	) => string | JSX.Element | JSX.Element[];
	ladder: Ladder;
	name?: string;
	updateLadder: VoidFunction;
	updateMatches: (matches: MatchesV2) => void;
	updateRooms: (rooms: string[]) => void;
};

export type DisplayedLadderSource =
	{ kind: "division"; index: number } | { kind: "postPrelim"; index: number };

export enum EditingStatus {
	NEW = "Add Rooms",
	EDITING = "Done Adding Rooms",
	EDITED = "Edit Rooms"
}

const DisplayedLadder = ({
	source,
	hideIfPublic,
	ladder,
	name,
	updateLadder,
	updateMatches,
	updateRooms
}: DisplayedLadderProps) => {
	const { codeSheet: codeSheetFlag } = useFeatureFlags();
	const division =
		source.kind === "division" ? ladder.divisions?.[source.index] : undefined;
	const postPrelimRound =
		source.kind === "postPrelim"
			? ladder.postPrelimRounds?.[source.index]
			: undefined;
	const divisionMatches = division?.matches;
	const postPrelimMatches = postPrelimRound?.matches;
	const matches = useMemo(
		() =>
			divisionMatches ?? (postPrelimMatches ? [postPrelimMatches] : undefined),
		[divisionMatches, postPrelimMatches]
	);
	const initialPittings =
		matches ??
		(source.kind === "division"
			? pittingService
					.generateInitialPittings(ladder, source.index)
					.map(round =>
						round.map(room => ({ teams: room.map(team => ({ team })) }))
					)
			: []);
	const [roomEditStatus, setRoomEditStatus] = useState<EditingStatus>(
		(division?.rooms || postPrelimRound?.rooms)?.length
			? EditingStatus.EDITED
			: EditingStatus.NEW
	);

	const [pittings, setPittings] = useState<MatchesV2>(initialPittings);

	useEffect(() => {
		if (matches) {
			setPittings(matches);
		}
	}, [matches]);

	const [rooms, setRooms] = useState<string[]>(
		division?.rooms ||
			postPrelimRound?.rooms ||
			(pittings.length ? pittings[0].map(() => "") : [])
	);

	const [roundScoreEditStatuses, setRoundScoreEditStatuses] = useState<
		EditingStatus[]
	>(pittings.map(() => EditingStatus.NEW));

	if (ladder && pittings && pittings.length) {
		return (
			<Box className="displayed-ladder">
				<Typography className="ladder-header" variant="h3">
					{name || ""}
					{hideIfPublic(
						<Button
							sx={{ ml: "1em" }}
							className="hide-print"
							onClick={() => {
								if (roomEditStatus === EditingStatus.EDITING) {
									setRoomEditStatus(EditingStatus.EDITED);
									updateRooms(rooms);
								} else {
									setRoomEditStatus(EditingStatus.EDITING);
								}
							}}
						>
							{roomEditStatus}
						</Button>
					)}
					{codeSheetFlag &&
						pittings.every(round => round.every(room => !room.scoresheetId)) &&
						hideIfPublic(
							<UseScoreSheetsButton
								isLadderPublished={!!ladder.publicId}
								onYes={async () => {
									if (!ladder.publicId) {
										await ladderService.publishLadder(ladder);
									}

									const newPittings = pittings.map(round =>
										round.map(room => {
											if (room.scoresheetId) {
												return room;
											}

											const scoresheetId = uuid();
											scoreSheetService.addScoreSheet({
												id: scoresheetId,
												teams: room.teams.map((team, idx) => ({
													name: team.team,
													players: Array(4).fill(""),
													letter: LETTERS[idx]
												})),
												questions: EMPTY_QUESTIONS,
												status: RoundStatus.NOT_STARTED
											});
											return {
												...room,
												scoresheetId
											};
										})
									);
									updateMatches(
										pittings.map(round =>
											round.map(room => {
												const scoresheetId = uuid();
												scoreSheetService.addScoreSheet(
													{
														id: scoresheetId,
														teams: room.teams.map((team, idx) => ({
															name: team.team,
															players: Array(4).fill(""),
															letter: LETTERS[idx]
														})),
														questions: EMPTY_QUESTIONS,
														status: RoundStatus.NOT_STARTED
													},
													ladder.id
												);
												return {
													...room,
													scoresheetId
												};
											})
										)
									);
									setPittings(newPittings);
									updateLadder();
									setRoundScoreEditStatuses(
										roundScoreEditStatuses.map(() => EditingStatus.EDITED)
									);
								}}
							/>
						)}
					{source.kind === "division" &&
					ladder.isSwiss() &&
					(pittings[pittings.length - 1]?.some(room =>
						room.teams.some(team => team.swissPoints !== undefined)
					) ||
						ladder.numRounds > pittings.length)
						? hideIfPublic(
								<Button
									sx={{ ml: "1em" }}
									onClick={() => {
										let newPittings = [...pittings];
										newPittings[newPittings.length - 1] = newPittings[
											newPittings.length - 1
										].map(room => {
											if (ladder?.ladderType === LadderStyle.SWISS_BY_POINTS) {
												return addSwissByPointsPoints(
													room,
													newPittings[newPittings.length - 1]
												);
											} else {
												return addSwissPoints(room);
											}
										});

										if (ladder?.divisions?.[source.index]) {
											ladder.divisions[source.index].matches = newPittings;
										}
										if (ladder.numRounds > pittings.length) {
											newPittings.push(
												pittingService
													.generateNextSwissRound(ladder, source.index)
													.map(room => {
														const scoresheetId = uuid();
														scoreSheetService.addScoreSheet(
															{
																id: scoresheetId,
																teams: room.map((team, idx) => ({
																	name: team,
																	players: Array(4).fill(""),
																	letter: LETTERS[idx]
																})),
																questions: EMPTY_QUESTIONS,
																status: RoundStatus.NOT_STARTED
															},
															ladder.id
														);
														return {
															scoresheetId,
															teams: room.map(team => ({ team }))
														};
													})
											);
										}
										updateMatches(newPittings);
										setPittings(newPittings);
										if (ladder.numRounds > pittings.length) {
											setRoundScoreEditStatuses([
												...roundScoreEditStatuses,
												EditingStatus.NEW
											]);
										}
									}}
								>
									Finish Round
									{ladder.numRounds > pittings.length
										? "/Generate Next Round"
										: ""}
								</Button>
							)
						: ""}
				</Typography>
				<LadderTable
					divisionIdx={source.kind === "division" ? source.index : undefined}
					hideIfPublic={hideIfPublic}
					isSwiss={ladder.isSwiss()}
					isSwissByPoints={ladder.ladderType === LadderStyle.SWISS_BY_POINTS}
					ladderId={ladder.id}
					matches={matches}
					pittings={pittings}
					publicLadderId={ladder.publicId}
					postPrelimRound={postPrelimRound?.name}
					postPrelimRoundIndex={
						source.kind === "postPrelim" ? source.index : undefined
					}
					roomEditStatus={roomEditStatus}
					rooms={rooms}
					roundScoreEditStatuses={roundScoreEditStatuses}
					setPittings={setPittings}
					setRooms={setRooms}
					setRoundScoreEditStatuses={setRoundScoreEditStatuses}
					updateMatches={updateMatches}
				/>
			</Box>
		);
	} else {
		return <></>;
	}
};

export default DisplayedLadder;

import React, { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EditingStatus } from "../components/DisplayLadder/DisplayedLadder";
import TeamDisplay from "../components/DisplayLadder/TeamDisplay";
import { useLadder } from "../services/ladderService";
import Skeleton from "@mui/material/Skeleton";
import Box from "@mui/material/Box";
import MuiLink from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

const LadderRow = () => {
	const [query] = useSearchParams();
	const ladderId: string | null = query.get("ladder");
	const publicLadderId: string | null =
		query.get("publicLadderId") || query.get("publicId");
	const divisionNumber = parseInt(query.get("division") || "", 10);
	const postPrelimRoundName = query.get("roundName") || undefined;
	const postPrelimRoundIndex = query.get("roundIndex")
		? parseInt(query.get("roundIndex") || "", 10)
		: undefined;
	const roomNumber = parseInt(query.get("room") || "", 10);
	const { ladder, isLadderLoading } = useLadder({ ladderId, publicLadderId });

	const isPostPrelimRoute =
		postPrelimRoundName !== undefined && Number.isInteger(postPrelimRoundIndex);
	const postPrelimRound = isPostPrelimRoute
		? ladder?.postPrelimRounds?.[postPrelimRoundIndex as number]
		: undefined;
	const division = isPostPrelimRoute
		? undefined
		: ladder?.divisions?.[divisionNumber];
	const matches = useMemo(
		() =>
			isPostPrelimRoute
				? postPrelimRound
					? [postPrelimRound.matches]
					: undefined
				: division?.matches,
		[division?.matches, isPostPrelimRoute, postPrelimRound]
	);
	const rooms = postPrelimRound?.rooms ?? division?.rooms;
	const sectionName = postPrelimRound?.name ?? division?.division ?? "";

	const roomCount = matches?.[0]?.length ?? 0;
	const hasSelectedSection =
		postPrelimRound !== undefined || division !== undefined;
	const hasValidRoom =
		hasSelectedSection &&
		Number.isInteger(roomNumber) &&
		roomNumber >= 0 &&
		roomNumber < roomCount;

	const row = useMemo(
		() => (hasValidRoom ? matches?.map(round => round[roomNumber]) : []),
		[hasValidRoom, matches, roomNumber]
	);

	const ladderQuery = ladderId
		? `ladder=${ladderId}`
		: publicLadderId
			? `publicId=${publicLadderId}`
			: "";

	if (!ladder || !row || !hasSelectedSection || !hasValidRoom) {
		if (isLadderLoading) {
			return (
				<Skeleton variant="rounded" width="100%" height={200}>
					<Typography variant="h6"></Typography>
					<Typography variant="body1"></Typography>
					<Typography variant="body1"></Typography>
				</Skeleton>
			);
		} else {
			return (
				<Box component="section" className="App-page ladder-display">
					<Typography>You may have reached this page in error</Typography>
				</Box>
			);
		}
	}

	return (
		<Box component="section" className="App-page ladder-display">
			<Stack direction="row" spacing={4} sx={{ alignItems: "center" }}>
				<Typography variant="h5" component="h2">
					{ladder.name}
				</Typography>
				<MuiLink
					component={Link}
					to={`/ladder?${ladderQuery}`}
					underline="hover"
					className="hide-print"
				>
					Full Ladder
				</MuiLink>
			</Stack>
			<Box sx={{ mt: 2 }}>
				<Typography variant="h6" component="h3">
					{sectionName}{" "}
					{rooms?.[roomNumber] ? (
						<Typography
							component="pre"
							variant="body1"
							sx={{ display: "inline", m: 0 }}
						>
							{rooms[roomNumber]}
						</Typography>
					) : (
						`Room ${roomNumber + 1}`
					)}
				</Typography>
			</Box>
			<TableContainer>
				<Table>
					<TableHead>
						<TableRow>
							{matches?.map((_, roundIndex) => (
								<TableCell key={roundIndex}>
									{postPrelimRound?.name ?? `Round ${roundIndex + 1}`}
								</TableCell>
							))}
							{rooms?.[roomNumber] && <TableCell>Room</TableCell>}
						</TableRow>
					</TableHead>
					<TableBody>
						<TableRow>
							{row.map((pitting, roundIndex) => (
								<TableCell key={roundIndex}>
									<Paper
										variant="outlined"
										sx={{ p: 1.25, bgcolor: "background.paper" }}
									>
										<Stack spacing={0}>
											{pitting?.teams.map((team, teamIdx) => (
												<TeamDisplay
													key={`${team.team}-${teamIdx}`}
													onScoreChange={() => undefined}
													roundEditStatus={EditingStatus.EDITED}
													score={team.score}
													swissPoints={team.swissPoints}
													team={team.team}
												/>
											))}
										</Stack>
										{pitting?.scoresheetId ? (
											<Box
												className="score-sheet-link hide-print"
												sx={{ mt: 1.25 }}
											>
												<MuiLink
													component={Link}
													to={`/score-sheet?ladder=${query.get("ladder")}&round=${pitting.scoresheetId}`}
													underline="hover"
													className="hide-print"
												>
													Score Sheet
												</MuiLink>
											</Box>
										) : null}
									</Paper>
								</TableCell>
							))}
							{rooms?.[roomNumber] && (
								<TableCell>
									<Typography component="pre" variant="body1" sx={{ m: 0 }}>
										{rooms[roomNumber]}
									</Typography>
								</TableCell>
							)}
						</TableRow>
					</TableBody>
				</Table>
			</TableContainer>
		</Box>
	);
};

export default LadderRow;

import React, { useMemo } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import ladderService, { useLadder } from "../services/ladderService";
import { MatchesV2 } from "../types/Matches";
import DisplayedLadder from "../components/DisplayLadder/DisplayedLadder";
import { useViewContext } from "../contexts/ViewContext";
// @ts-ignore
import "./LadderDisplay.css";

const LadderDisplay = () => {
	const ladderId: string | null = useSearchParams()[0].get("ladder");
	const publicId: string | null = useSearchParams()[0].get("publicId");
	const { ladder, updateLadder, isLadderLoading } = useLadder({
		ladderId,
		publicLadderId: publicId
	});

	const { condensed, setCondensed } = useViewContext();

	const hideIfPublic = (
		elem: string | JSX.Element | JSX.Element[]
	): string | JSX.Element | JSX.Element[] => (ladderId ? elem : "");

	const canStillGoBack = useMemo(() => {
		return !ladder?.divisions?.some(div => div.matches);
	}, [ladder]);

	if (ladder) {
		const message = ladder.displayedMessage();
		return (
			<Box component="section" sx={{ display: "grid", gap: 2 }}>
				<Paper
					elevation={0}
					sx={{
						p: { xs: condensed ? 1 : 3, md: condensed ? 1 : 4 },
						bgcolor: "background.paper"
					}}
				>
					<Stack
						direction={{ xs: "column", sm: "row" }}
						spacing={2}
						sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
					>
						<Typography variant="h2" className="page-header">
							{ladder.name}
						</Typography>
						{ladderId ? (
							""
						) : (
							<FormControlLabel
								className="hide-print"
								control={
									<Switch
										checked={condensed}
										onChange={e => setCondensed(e.target.checked)}
									/>
								}
								label="Show Condensed View"
							/>
						)}
						<Button
							className="hide-print"
							component={RouterLink}
							to={`/scoreboard${ladderId ? `?ladder=${ladderId}` : `?publicId=${publicId}`}`}
							variant="outlined"
						>
							Scoreboard
						</Button>
					</Stack>
					{message ? (
						<Alert
							severity="info"
							sx={{
								mt: 2,
								border: 1,
								borderColor: "divider",
								bgcolor: "background.default"
							}}
						>
							{message}
						</Alert>
					) : null}
					{hideIfPublic(
						<Typography
							color="text.secondary"
							sx={{ mt: 2 }}
							className="hide-print"
						>
							Click and drag to move a match up and down to a different room.
						</Typography>
					)}
					{canStillGoBack &&
						hideIfPublic(
							<Button
								component={RouterLink}
								to={`/draw?ladder=${ladderId}`}
								variant="text"
								sx={{ mt: 1 }}
							>
								Add/Remove Teams
							</Button>
						)}
				</Paper>
				<Grid
					className="multi-ladder-display"
					container
					spacing={condensed ? 1.5 : 4}
				>
					{ladder?.divisions?.map((division, idx) => (
						<Grid
							key={division.division}
							size={{ xs: 12, lg: condensed ? 6 : 12 }}
						>
							<DisplayedLadder
								divisionNumber={idx}
								key={division.division}
								name={division.division}
								ladder={ladder}
								updateMatches={(matches: MatchesV2) => {
									if (ladder?.divisions) {
										ladder.divisions[idx].matches = matches;
										ladderService.editLadder(ladder);
									}
								}}
								updateRooms={(rooms: string[]) => {
									if (ladder?.divisions) {
										ladder.divisions[idx].rooms = rooms;
										ladderService.editLadder(ladder);
									}
								}}
								updateLadder={updateLadder}
								hideIfPublic={hideIfPublic}
							/>
						</Grid>
					))}
				</Grid>
			</Box>
		);
	} else if (isLadderLoading) {
		return (
			<Skeleton variant="rounded">
				<Box component="section" sx={{ display: "grid", gap: 2 }}>
					<Paper
						elevation={0}
						sx={{ p: { xs: 3, md: 4 }, bgcolor: "background.paper" }}
					>
						<Stack
							direction={{ xs: "column", sm: "row" }}
							spacing={2}
							sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
						>
							<Typography variant="h2"></Typography>
						</Stack>
					</Paper>
				</Box>
			</Skeleton>
		);
	} else {
		return (
			<Box component="section" sx={{ p: 3 }}>
				<Typography>You may have reached this page in error</Typography>
			</Box>
		);
	}
};

export default LadderDisplay;

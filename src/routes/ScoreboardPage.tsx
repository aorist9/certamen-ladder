import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import Scoreboard from "../components/Scoreboard";
import { useLadder } from "../services/ladderService";
import { useViewContext } from "../contexts/ViewContext";
import FormControlLabel from "@mui/material/FormControlLabel";
// @ts-ignore
import "./ScoreboardPage.css";

const ScoreboardPage = () => {
	const ladderId: string | null = useSearchParams()[0].get("ladder");
	const publicId: string | null = useSearchParams()[0].get("publicId");
	const { ladder, isLadderLoading } = useLadder({
		ladderId,
		publicLadderId: publicId
	});
	const { condensed, setCondensed } = useViewContext();

	const header = (
		<Paper
			elevation={0}
			sx={{
				p: { xs: condensed ? 1 : 3, md: condensed ? 1 : 4 },
				bgcolor: "background.paper"
			}}
		>
			<Stack
				direction={{ xs: "column", sm: "row" }}
				sx={{
					spacing: 2,
					justifyContent: "space-between",
					alignItems: "flex-start"
				}}
			>
				<Typography variant="h4" className="page-header">
					{ladder?.name}
				</Typography>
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
				<Button
					component={RouterLink}
					to={`/ladder${ladderId ? `?ladder=${ladderId}` : `?publicId=${publicId}`}`}
					variant="outlined"
				>
					Ladder
				</Button>
			</Stack>
		</Paper>
	);

	if (
		ladder?.divisions?.length &&
		ladder.divisions?.some(d => d.matches?.length)
	) {
		return (
			<Box component="section" sx={{ display: "grid", gap: 2 }}>
				{header}
				<Grid container spacing={condensed ? 1 : 2} sx={{ flexWrap: "wrap" }}>
					{ladder.divisions.map((d, idx) => (
						<Grid
							key={d.division}
							size={{ xs: 12, md: condensed ? 6 : 12, lg: 6 }}
						>
							<Scoreboard
								divisionNumber={idx}
								isLadderLoading={isLadderLoading}
								ladder={ladder}
								name={d.division}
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
					<Grid container spacing={2} sx={{ flexWrap: "wrap" }}>
						<Grid size={{ xs: 12, lg: 6 }}></Grid>
						<Grid size={{ xs: 12, lg: 6 }}></Grid>
					</Grid>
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

export default ScoreboardPage;

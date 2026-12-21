import React, { useMemo, useState } from "react";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import calculateScores, { sortScores } from "../utils/calculateScores";
import ladderService from "../services/ladderService";
import { Ladder } from "../types/LadderType";
import { RoomV2 } from "../types/Matches";

type MatchDraftTeam = {
	team: string;
	division: string;
	showDivision: boolean;
};

type MatchDraft = {
	teams: MatchDraftTeam[];
};

type PostPrelimRoundDialogProps = {
	ladder: Ladder;
	onSave?: (ladder: Ladder) => void;
};

const teamKey = (divisionIndex: number, team: string) =>
	`${divisionIndex}:${team}`;

const PostPrelimRoundDialog = ({ ladder, onSave }: PostPrelimRoundDialogProps) => {
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const [pendingTeams, setPendingTeams] = useState<string[]>([]);
	const [matches, setMatches] = useState<MatchDraft[]>([]);
	const [confirming, setConfirming] = useState(false);

	const divisions = useMemo(
		() =>
			ladder.divisions?.map((division, divisionIndex) => ({
				name: division.division || `Division ${divisionIndex + 1}`,
				scores: [...calculateScores(ladder, divisionIndex)].sort(sortScores)
			})) || [],
		[ladder]
	);

	const reset = () => {
		setName("");
		setPendingTeams([]);
		setMatches([]);
		setConfirming(false);
	};

	const close = () => {
		setOpen(false);
		reset();
	};

	const toggleTeam = (key: string) => {
		setPendingTeams(current =>
			current.includes(key)
				? current.filter(team => team !== key)
				: [...current, key]
		);
	};

	const addMatch = () => {
		if (pendingTeams.length < 2 || pendingTeams.length > 4) {
			return;
		}

		setMatches(current => [
			...current,
			{
				teams: pendingTeams.map(key => {
					const divisionIndex = Number(key.slice(0, key.indexOf(":")));
					const team = key.slice(key.indexOf(":") + 1);
					const division = divisions[divisionIndex];
					return {
						team,
						division: division?.name || `Division ${divisionIndex + 1}`,
						showDivision: true
					};
				})
			}
		]);
		setPendingTeams([]);
	};

	const formatTeamName = (team: MatchDraftTeam) =>
		team.showDivision ? `${team.team} (${team.division})` : team.team;

	const review = () => {
		if (name.trim() && matches.length > 0) {
			setConfirming(true);
		}
	};

	const save = () => {
		const savedMatches: RoomV2[] = matches.map(match => ({
			teams: match.teams.map(team => ({ team: formatTeamName(team) }))
		}));

		ladder.postPrelimRounds = [
			...(ladder.postPrelimRounds || []),
			{ name: name.trim(), matches: savedMatches }
		];
		ladderService.editLadder(ladder);
		onSave?.(ladder);
		close();
	};

	return (
		<>
			<Button variant="outlined" onClick={() => setOpen(true)}>
				Create Post-Prelim Round
			</Button>
			<Dialog open={open} onClose={close} fullWidth maxWidth="md">
				<DialogTitle>
					{confirming ? "Confirm post-prelim round" : "Create post-prelim round"}
				</DialogTitle>
				<DialogContent>
					{confirming ? (
						<Stack spacing={2} sx={{ mt: 1 }}>
							<Typography variant="h6">{name.trim()}</Typography>
							<TableContainer>
								<Table size="small">
									<TableHead>
										<TableRow>
											<TableCell>Match</TableCell>
											<TableCell>Teams</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{matches.map((match, index) => (
											<TableRow key={index}>
												<TableCell>{index + 1}</TableCell>
												<TableCell>
													{match.teams.map(formatTeamName).join(" vs. ")}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</TableContainer>
						</Stack>
					) : (
						<Stack spacing={2} sx={{ mt: 1 }}>
						<TextField
							label="Round name"
							value={name}
							onChange={event => setName(event.target.value)}
							fullWidth
							required
						/>

						<Typography variant="h6">Teams by division</Typography>
						<Stack spacing={2}>
							{divisions.map((division, divisionIndex) => (
								<Stack key={division.name} spacing={1}>
									<Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
										{division.name}
									</Typography>
									<TableContainer>
										<Table size="small">
											<TableHead>
												<TableRow>
													<TableCell padding="checkbox">Select</TableCell>
													<TableCell>Team</TableCell>
													{ladder.divisions?.[divisionIndex].matches?.map((_, roundIndex) => (
														<TableCell key={roundIndex} align="right">
															Round {roundIndex + 1}
														</TableCell>
													))}
													{ladder.isSwiss() ? (
														<TableCell align="right">Total Swiss Points</TableCell>
													) : null}
													<TableCell align="right">Total Score</TableCell>
												</TableRow>
											</TableHead>
											<TableBody>
												{division.scores.map(score => {
													const key = teamKey(divisionIndex, score.team);
													const alreadyInMatch = matches.some(match =>
														match.teams.some(team =>
															team.team === score.team && team.division === division.name
														)
													);
													return (
														<TableRow
															key={key}
															selected={pendingTeams.includes(key) || alreadyInMatch}
															>
															<TableCell padding="checkbox">
																<Checkbox
																	checked={pendingTeams.includes(key)}
																	disabled={alreadyInMatch}
																	onChange={() => toggleTeam(key)}
																/>
															</TableCell>
															<TableCell>{score.team}</TableCell>
															{score.roundScores.map((roundScore, roundIndex) => (
																<TableCell key={roundIndex} align="right">
																	{roundScore}
																	{score.roundSwiss && score.roundSwiss.length > roundIndex
																		? ` / ${score.roundSwiss[roundIndex]}`
																		: ""}
																</TableCell>
															))}
															{ladder.isSwiss() ? (
																<TableCell align="right">{score.swissTotal}</TableCell>
															) : null}
															<TableCell align="right">{score.total}</TableCell>
														</TableRow>
													);
												})}
											</TableBody>
										</Table>
									</TableContainer>
								</Stack>
							))}
						</Stack>

						<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
							<Typography color="text.secondary">
								Select 2–4 teams for a match
							</Typography>
							<Button
								variant="outlined"
								onClick={addMatch}
								disabled={pendingTeams.length < 2 || pendingTeams.length > 4}
							>
								Add match
							</Button>
						</Stack>

						{matches.length > 0 ? (
							<>
								<Divider />
								<Typography variant="h6">Matches</Typography>
								<TableContainer>
									<Table size="small">
										<TableHead>
											<TableRow>
												<TableCell>Match</TableCell>
												<TableCell>Teams</TableCell>
												<TableCell align="right">Action</TableCell>
											</TableRow>
										</TableHead>
										<TableBody>
											{matches.map((match, index) => (
												<TableRow key={index}>
													<TableCell>{index + 1}</TableCell>
													<TableCell>
														<Stack spacing={0.5}>
															{match.teams.map(team => (
																<Stack
																	key={`${team.division}:${team.team}`}
																	direction="row"
																	sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
																>
																	<Typography>
																		{team.showDivision
																			? `${team.team} (${team.division})`
																			: team.team}
																	</Typography>
																		<FormControlLabel
																			control={
																			<Switch
																				checked={team.showDivision}
																				onChange={event =>
																					setMatches(current =>
																						current.map((currentMatch, matchIndex) =>
																							matchIndex === index
																									? {
																									teams: currentMatch.teams.map(currentTeam =>
																										`${currentTeam.division}:${currentTeam.team}` ===
																											`${team.division}:${team.team}`
																											? { ...currentTeam, showDivision: event.target.checked }
																											: currentTeam
																									)
																									}
																									: currentMatch
																						)
																					)
																				}
																			/>
																			}
																			label="Show division"
																		/>
																</Stack>
															))}
														</Stack>
													</TableCell>
													<TableCell align="right">
														<Button
															color="error"
															onClick={() =>
																setMatches(current =>
																	current.filter((_, idx) => idx !== index)
																)
															}
														>
															Remove
														</Button>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</TableContainer>
							</>
						) : null}
					</Stack>
					)}
				</DialogContent>
				<DialogActions>
					{confirming ? (
						<>
							<Button onClick={() => setConfirming(false)}>Back</Button>
							<Button variant="contained" onClick={save}>Save round</Button>
						</>
					) : (
						<>
							<Button onClick={close}>Cancel</Button>
							<Button
								variant="contained"
								onClick={review}
								disabled={!name.trim() || matches.length === 0}
							>
								Review round
							</Button>
						</>
					)}
				</DialogActions>
			</Dialog>
		</>
	);
};

export default PostPrelimRoundDialog;

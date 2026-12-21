import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import TableCell from "@mui/material/TableCell";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BACKEND_URL } from "../../services/ladderService";

const RoomLinkCell = ({
	divisionIdx,
	ladderId,
	postPrelimRound,
	postPrelimRoundIndex,
	publicLadderId,
	roomIdx,
	scoreSheetIds
}: {
	ladderId?: string;
	postPrelimRound?: string;
	postPrelimRoundIndex?: number;
	publicLadderId?: string;
	divisionIdx?: number;
	roomIdx: number;
	scoreSheetIds: string[];
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const [isError, setIsError] = useState(false);
	const [email, setEmail] = useState("");
	const addRoomSelection = (params: URLSearchParams) => {
		if (divisionIdx !== undefined) {
			params.set("division", String(divisionIdx));
		} else if (postPrelimRound && postPrelimRoundIndex !== undefined) {
			params.set("roundName", postPrelimRound);
			params.set("roundIndex", String(postPrelimRoundIndex));
		}
		params.set("room", String(roomIdx));
	};
	const roomLinkParams = new URLSearchParams(
		ladderId ? { ladder: ladderId } : { publicId: publicLadderId || "" }
	);
	addRoomSelection(roomLinkParams);
	const roomLinkQuery = roomLinkParams.toString();
	const roomLink = `/ladder-row?${roomLinkQuery}`;
	const emailRoomLinkParams = new URLSearchParams({
		publicLadderId: publicLadderId || ""
	});
	addRoomSelection(emailRoomLinkParams);
	const roomLinkUrl = `${process.env.NODE_ENV === "production" ? "https://aorist9.github.io/certamen-ladder" : "http://localhost:3030"}/#/ladder-row?${emailRoomLinkParams.toString()}`;

	const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setIsError(false);
		setIsLoading(true);
		try {
			const response = await window.fetch(
				`${BACKEND_URL}/api/certamen/score-keepers.php`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						email,
						ladderId,
						roomLink: roomLinkUrl,
						scoreSheets: scoreSheetIds.map((id, idx) => ({
							id,
							round: `Round ${idx + 1}`
						}))
					})
				}
			);

			if (response.status === 204) {
				setEmail("");
			} else {
				setIsError(true);
			}
		} catch (error) {
			console.error(error);
			setIsError(true);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<TableCell className="hide-print">
			<Stack spacing={1.5} sx={{ minWidth: 280 }}>
				<MuiLink component={Link} to={roomLink} underline="hover">
					Page with just this room's rounds
				</MuiLink>
				{ladderId &&
					publicLadderId &&
					(isLoading ? (
						<Typography variant="body2">Loading...</Typography>
					) : (
						<Box component="form" onSubmit={onSubmit}>
							<Stack spacing={1}>
								<TextField
									size="small"
									label="Scorekeeper's Email"
									value={email}
									onChange={e => setEmail(e.target.value)}
								/>
								<Button
									variant="contained"
									disabled={email === ""}
									type="submit"
								>
									Email Scoresheets and passwords
								</Button>
								{isError && (
									<Alert severity="error">
										Error sending email. Please try again.
									</Alert>
								)}
							</Stack>
						</Box>
					))}
			</Stack>
		</TableCell>
	);
};

export default RoomLinkCell;

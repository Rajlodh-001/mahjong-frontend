export function SeatHoldMessage({
  playerName,
  seatCount,
}: {
  playerName: string;
  seatCount: number;
}) {
  return (
    <>
      Seats locked for <strong>{playerName}</strong>
      {' · '}
      {seatCount} {seatCount === 1 ? 'seat' : 'seats'}
    </>
  );
}

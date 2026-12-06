import { Badge } from '../../../components/ui/Badge';
import type { Citizen } from '../../../types/citizen';

export function CitizenStatusBadge({ status }: { status: Citizen['status'] }) {
	const variant =
		status === 'Активная'
			? 'success'
			: status === 'На проверке'
				? 'warning'
				: 'neutral';
	return <Badge variant={variant}>{status}</Badge>;
}
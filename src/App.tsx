import { useState } from 'react';
import LoginModal from './LoginModal';
import { snapshotUrl, useDiscovery } from './api';
import type { Device } from './types';

/**
 * This is our device discovery screen. It works, and it is bad.
 *
 * Everything the backend returns is on screen somewhere, which is most of the
 * problem. Rip it up.
 */
export default function App() {
	const { devices, refresh } = useDiscovery();
	const [loginTarget, setLoginTarget] = useState<Device | null>(null);
	const [loggedOutDevices, setLoggedOutDevices] = useState<Set<string>>(
		() => new Set(),
	);

	function handleLoginDone() {
		if (loginTarget) {
			setLoggedOutDevices((current) => {
				const next = new Set(current);
				next.delete(loginTarget.id);
				return next;
			});
		}
		refresh();
	}

	return (
		<div>
			<div className="refreshButton">
				<button type="button" onClick={refresh}>
					refresh
				</button>
			</div>
			<h1>Device Manager</h1>
			<table border={1}>
				<thead>
					<tr>
						<th>snapshot</th>
						<th>ip</th>
						<th>nickname</th>
						<th>model</th>
						<th>serial</th>
						<th>mac</th>
						<th>firmware</th>
						<th>group</th>
						<th>kind</th>
						<th>favorite</th>
						<th>online</th>
						<th>lastSeen</th>
						<th>authState</th>
						<th />
					</tr>
				</thead>
				<tbody>
					{devices.map((d) => (
						<tr key={d.id}>
							<td>
								<img src={snapshotUrl(d.id)} alt="" width={80} />
							</td>
							<td>{d.ip}</td>
							<td>{d.nickname}</td>
							<td>{d.model}</td>
							<td>{d.serial}</td>
							<td>{d.mac}</td>
							<td>{d.firmware}</td>
							<td>{d.group}</td>
							<td>{d.kind}</td>
							<td>{String(d.favorite)}</td>
							<td>{String(d.online)}</td>
							<td>{d.lastSeen}</td>
							<td>
								{loggedOutDevices.has(d.id) ? 'logged out' : d.authState}
							</td>
							<td>
								{d.authState === 'ok' && !loggedOutDevices.has(d.id) ? (
									<button
										type="button"
										onClick={() =>
											setLoggedOutDevices(
												(current) => new Set(current).add(d.id),
											)
										}
									>
										log out
									</button>
								) : (
									<button type="button" onClick={() => setLoginTarget(d)}>
										log in
									</button>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
			{loginTarget ? (
				<LoginModal
					device={loginTarget}
					onClose={() => setLoginTarget(null)}
					onDone={handleLoginDone}
				/>
			) : null}
		</div>
	);
}

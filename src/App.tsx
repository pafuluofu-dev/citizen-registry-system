import {
	BrowserRouter,
	Navigate,
	Route,
	Routes,
	useParams,
} from 'react-router-dom';
import { CitizensProvider } from './context/CitizensContext';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Citizens } from './pages/Citizens';
import { CitizenDetails } from './pages/CitizenDetails';
import { CitizenForm } from './pages/CitizenForm';
import { Analytics } from './pages/Analytics';
import { Applications } from './pages/Applications';
import { Settings } from './pages/Settings';

function EditCitizenFormRoute() {
	const { id } = useParams();

	return <CitizenForm key={id} />;
}

function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<CitizensProvider>
				<Routes>
					<Route element={<MainLayout />}>
						<Route
							index
							element={<Dashboard />}
						/>

						<Route
							path='/citizens'
							element={<Citizens />}
						/>

						<Route
							path='/citizens/new'
							element={<CitizenForm key='new' />}
						/>

						<Route
							path='/citizens/:id'
							element={<CitizenDetails />}
						/>

						<Route
							path='/citizens/:id/edit'
							element={<EditCitizenFormRoute />}
						/>

						<Route
							path='/analytics'
							element={<Analytics />}
						/>

						<Route
							path='/applications'
							element={<Applications />}
						/>

						<Route
							path='/settings'
							element={<Settings />}
						/>

						<Route
							path='*'
							element={
								<Navigate
									to='/'
									replace
								/>
							}
						/>
					</Route>
				</Routes>
			</CitizensProvider>
		</BrowserRouter>
	);
}

export default App;

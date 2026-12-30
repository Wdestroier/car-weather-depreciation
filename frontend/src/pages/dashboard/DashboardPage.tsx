import { AppLocalization } from '../../locales/AppLocalization'
import { useState, useRef, useEffect } from 'react'
import { Dialog } from '../../components/Dialog'
import type { Vehicle } from '../../models/Vehicle'
import type { VehicleExposureSummary } from '../../models/VehicleExposureSummary'
import type { ExposureInterval } from '../../models/ExposureInterval'
import { VehicleService } from '../../services/VehicleService'
import { Header } from './components/Header'
import { Garage } from './components/Garage'
import { EmptyGarage } from './components/EmptyGarage'
import { Overview } from './components/Overview'
import { VehicleHero } from './components/VehicleHero'
import { History } from './components/History'
import { HowItWorks } from './components/HowItWorks'
import { Editor, type Action } from './components/Editor'
import './DashboardPage.css'

type Selection = { vehicle: Vehicle; summary: VehicleExposureSummary; records: ExposureInterval[] }

export function DashboardPage() {
  const [cars, setCars] = useState<Vehicle[]>([])
  const [selection, setSelection] = useState<Selection>()
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [modal, setModal] = useState<'info' | 'garage' | Action>()
  const request = useRef(0)

  const close = () => setModal(undefined)
  const create = () => setModal({ kind: 'car' })

  async function load() {
    const key = ++request.current

    setLoading(true)
    setFailed(false)

    try {
      const list = await VehicleService.list()
      if (request.current !== key) return

      setCars(list)
      const id = Number(localStorage.getItem('vehicle'))
      const vehicle = list.find((v) => v.id === id) ?? list[0]

      if (!vehicle) {
        localStorage.removeItem('vehicle')
        setSelection(undefined)
        return
      }

      const [summary, records] = await Promise.all([
        VehicleService.getSummary(vehicle.id),
        VehicleService.listExposures(vehicle.id),
      ])

      if (request.current === key) setSelection({ vehicle, summary, records })
    } catch {
      if (request.current === key) setFailed(true)
    } finally {
      if (request.current === key) setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    return () => {
      request.current++
    }
  }, [])

  function select(id?: number) {
    close()
    if (id) localStorage.setItem('vehicle', String(id))
    if (id !== selection?.vehicle.id) window.scrollTo({ top: 0 })
    void load()
  }

  const current = loading || failed ? undefined : selection

  return (
    <>
      <Header
        hasVehicle={!!current}
        info={() => setModal('info')}
        garage={() => setModal('garage')}
      />
      <main>
        {loading ? (
          <p className="wrap content" role="status">
            {AppLocalization.current.loading}
          </p>
        ) : failed ? (
          <p className="wrap content" role="alert">
            {AppLocalization.current.loadError}{' '}
            <button className="underline" onClick={load}>
              {AppLocalization.current.retry}
            </button>
          </p>
        ) : current ? (
          <>
            <VehicleHero
              car={current.vehicle}
              register={() => setModal({ kind: 'record', vehicle: current.vehicle })}
            />
            <div className="wrap content">
              <Overview
                summary={current.summary}
                records={current.records}
                info={() => setModal('info')}
              />
              <History
                records={current.records}
                edit={(record) => setModal({ kind: 'record', vehicle: current.vehicle, record })}
                remove={(record) =>
                  setModal({ kind: 'removeRecord', vehicle: current.vehicle, record })
                }
              />
            </div>
          </>
        ) : (
          <EmptyGarage add={create} />
        )}
      </main>
      {modal === 'info' && (
        <Dialog title={AppLocalization.current.howItWorks} close={close}>
          <HowItWorks />
        </Dialog>
      )}
      {modal === 'garage' && (
        <Dialog title={AppLocalization.current.garage} close={close}>
          <Garage
            cars={cars}
            selected={current?.vehicle.id}
            select={select}
            edit={(vehicle) => setModal({ kind: 'car', vehicle })}
            remove={(vehicle) => setModal({ kind: 'removeCar', vehicle })}
          />
        </Dialog>
      )}
      {typeof modal === 'object' && <Editor action={modal} close={close} saved={select} />}
    </>
  )
}

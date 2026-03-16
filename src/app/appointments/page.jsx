"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { Calendar, Clock, MapPin, Trash2, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AppointmentsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    service: "fitting",
    appointmentDate: "",
    appointmentTime: "",
    notes: ""
  })

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    fetchAppointments()
  }, [user, router])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const token = user?.id
      
      const res = await fetch("/api/appointments", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })

      if (res.ok) {
        const { data } = await res.json()
        setAppointments(data || [])
      }
    } catch (err) {
      console.error("Error fetching appointments:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleBookAppointment = async (e) => {
    e.preventDefault()

    if (!formData.service || !formData.appointmentDate || !formData.appointmentTime) {
      alert("Please fill all required fields")
      return
    }

    try {
      const appointmentAt = `${formData.appointmentDate}T${formData.appointmentTime}:00`

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.id,
          service: formData.service,
          appointment_at: appointmentAt,
          notes: formData.notes
        })
      })

      if (res.ok) {
        alert("Appointment booked successfully!")
        setShowForm(false)
        setFormData({ service: "fitting", appointmentDate: "", appointmentTime: "", notes: "" })
        fetchAppointments()
      } else {
        alert("Failed to book appointment")
      }
    } catch (err) {
      console.error("Error booking appointment:", err)
      alert("Error booking appointment")
    }
  }

  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return

    try {
      await fetch(`/api/appointments/${appointmentId}`, {
        method: "DELETE"
      })

      alert("Appointment cancelled")
      fetchAppointments()
    } catch (err) {
      console.error("Error cancelling appointment:", err)
      alert("Error cancelling appointment")
    }
  }

  if (!user) return null

  return (
    <div className="px-6 md:px-16 py-20">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-4xl font-bold text-[var(--text-primary)]">
          My Appointments
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Book Appointment
        </button>
      </div>

      {/* Booking Form */}
      {showForm && (
        <div className="mb-10 p-6 bg-[var(--bg-header)] border border-[var(--border-soft)] rounded-xl">
          <h2 className="text-2xl font-semibold mb-6 text-[var(--text-primary)]">
            Book an Appointment
          </h2>

          <form onSubmit={handleBookAppointment} className="space-y-5 max-w-2xl">
            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
                Service Type
              </label>
              <select
                value={formData.service}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                className="input w-full"
              >
                <option value="fitting">Fitting & Alterations</option>
                <option value="consultation">Consultation</option>
                <option value="measurements">Measurements</option>
                <option value="customization">Customization Discussion</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
                Appointment Date
              </label>
              <input
                type="date"
                value={formData.appointmentDate}
                onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                className="input w-full"
                required
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
                Appointment Time
              </label>
              <input
                type="time"
                value={formData.appointmentTime}
                onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                className="input w-full"
                required
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-primary)]">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any special requests or details..."
                className="input w-full h-24"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                Confirm Appointment
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-outline"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Appointments List */}
      {loading ? (
        <p className="text-[var(--text-secondary)]">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[var(--text-secondary)] mb-4">
            You don't have any appointments yet.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Book Your First Appointment
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {appointments.map((apt) => {
            const appointmentDate = new Date(apt.appointment_at)
            const isUpcoming = appointmentDate > new Date()

            return (
              <div
                key={apt.id}
                className={`p-6 rounded-xl border ${
                  isUpcoming
                    ? "bg-[var(--bg-header)] border-[var(--border-soft)]"
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3 capitalize">
                      {apt.service.replace("-", " ")}
                    </h3>

                    <div className="space-y-2 text-[var(--text-secondary)]">
                      <div className="flex items-center gap-2">
                        <Calendar size={18} />
                        <span>
                          {appointmentDate.toLocaleDateString("en-IN", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={18} />
                        <span>
                          {appointmentDate.toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>

                      {apt.notes && (
                        <div className="pt-2">
                          <p className="text-sm">{apt.notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          apt.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : apt.status === "completed"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {apt.status?.charAt(0).toUpperCase() + apt.status?.slice(1)}
                      </span>
                    </div>
                  </div>

                  {isUpcoming && (
                    <button
                      onClick={() => handleCancelAppointment(apt.id)}
                      className="ml-4 text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

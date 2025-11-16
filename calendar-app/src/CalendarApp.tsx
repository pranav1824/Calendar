import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, AlertCircle, X } from 'lucide-react';

const CalendarApp = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today); // Start at current date
  const [selectedDate, setSelectedDate] = useState(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [eventsList, setEventsList] = useState([
    { id: 1, title: "New Year", date: "2020-01-01", time: "All day", duration: "all-day" },
    { id: 2, title: "Project overview & Analysis", date: "2020-01-02", time: "1:00 PM", duration: "1h 20m" },
    { id: 3, title: "Lunch with Sabrina", date: "2020-01-02", time: "3:00 PM", duration: "1h" },
    { id: 4, title: "Review work place safety", date: "2020-01-03", time: "11:00 AM", duration: "30m" },
    { id: 5, title: "Team alignment", date: "2020-01-03", time: "11:52 AM", duration: "1h" },
    { id: 6, title: "Marketing Sync", date: "2020-01-03", time: "1:00 PM", duration: "45m" },
    { id: 7, title: "Client Call", date: "2020-01-03", time: "2:00 PM", duration: "30m" },
    { id: 8, title: "Design Review", date: "2020-01-03", time: "2:30 PM", duration: "1h" },
    { id: 9, title: "Breakfast with Steven", date: "2020-01-04", time: "8:00 AM", duration: "1h" },
    { id: 10, title: "Lunch with Steven", date: "2020-01-05", time: "2:00 PM", duration: "1h" },
    { id: 11, title: "Flames vs Wild", date: "2020-01-05", time: "7:00 PM", duration: "2h" },
    { id: 12, title: "Collaboration session", date: "2020-01-06", time: "11:00 AM", duration: "1h" },
    { id: 13, title: "Lunch", date: "2020-01-06", time: "3:00 PM", duration: "1h" },
    { id: 14, title: "Christmas eve", date: "2020-01-07", time: "All day", duration: "all-day" },
    { id: 15, title: "Weekly Stand Up", date: "2020-01-08", time: "1:00 PM", duration: "20m" },
    { id: 16, title: "Team alignment", date: "2020-01-08", time: "11:30 AM", duration: "30m" },
    { id: 17, title: "Collaboration session", date: "2020-01-09", time: "10:15 AM", duration: "1h 15m" },
    { id: 18, title: "Lunch with Sabrina", date: "2020-01-09", time: "4:00 PM", duration: "45m" },
    { id: 19, title: "Review work place safety", date: "2020-01-10", time: "11:00 AM", duration: "30m" },
    { id: 20, title: "Team alignment", date: "2020-01-10", time: "11:30 AM", duration: "30m" },
    { id: 21, title: "Breakfast with Steven", date: "2020-01-11", time: "8:00 AM", duration: "1h" },
    { id: 22, title: "Oilers vs Flames", date: "2020-01-11", time: "10:00 PM", duration: "2h" },
    { id: 23, title: "Lunch with Steven", date: "2020-01-12", time: "2:00 PM", duration: "1h" }
  ]);

  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictDetails, setConflictDetails] = useState(null);

  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    duration: '1h'
  });

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getEventsForDate = (dateStr) => {
    return eventsList.filter(event => event.date === dateStr);
  };

  const hasConflicts = (dateEvents) => {
    if (dateEvents.length <= 1) return false;
    
    const parseTime = (timeStr) => {
      if (timeStr === "All day") return null;
      const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (!match) return null;
      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const period = match[3].toUpperCase();
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      return hours * 60 + minutes;
    };

    const parseDuration = (durStr) => {
      if (durStr === "all-day") return 1440;
      const hours = durStr.match(/(\d+)h/);
      const minutes = durStr.match(/(\d+)m/);
      return (hours ? parseInt(hours[1]) * 60 : 0) + (minutes ? parseInt(minutes[1]) : 0);
    };

    const timeSlots = dateEvents.map(e => {
      const start = parseTime(e.time);
      if (start === null) return null;
      const duration = parseDuration(e.duration);
      return { start, end: start + duration };
    }).filter(Boolean);

    for (let i = 0; i < timeSlots.length; i++) {
      for (let j = i + 1; j < timeSlots.length; j++) {
        const a = timeSlots[i];
        const b = timeSlots[j];
        if (a.start < b.end && b.start < a.end) return true;
      }
    }
    return false;
  };

  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = formatDateKey(date);
      const dayEvents = getEventsForDate(dateStr);
      days.push({ day, date, dateStr, events: dayEvents });
    }

    return days;
  }, [currentDate, eventsList]);

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const isToday = (date) => {
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (dateStr) => {
    return selectedDate === dateStr;
  };

  const isFriday = (date) => {
    return date.getDay() === 5;
  };

  const handleDayClick = (dateStr) => {
    setSelectedDate(dateStr);
  };

  const handleAddEventClick = () => {
    // If a date is selected, pre-fill it. Otherwise use today's date
    const dateToUse = selectedDate || formatDateKey(today);
    setNewEvent({
      title: '',
      date: dateToUse,
      time: '',
      duration: '1h'
    });
    setShowAddEvent(true);
  };

  const parseTime = (timeStr) => {
    if (!timeStr || timeStr === "All day") return null;
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return null;
    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  const parseDuration = (durStr) => {
    if (!durStr || durStr === "all-day") return 1440;
    const hours = durStr.match(/(\d+)h/);
    const minutes = durStr.match(/(\d+)m/);
    return (hours ? parseInt(hours[1]) * 60 : 0) + (minutes ? parseInt(minutes[1]) : 0);
  };

  const checkForConflicts = (newEventData) => {
    const existingEvents = getEventsForDate(newEventData.date);
    
    console.log('Checking conflicts for:', newEventData);
    console.log('Existing events on this date:', existingEvents);
    
    if (existingEvents.length === 0) {
      return { hasConflict: false, conflicts: [] };
    }

    // If new event is all day, check if there are any other events
    if (newEventData.time === "All day") {
      return { hasConflict: existingEvents.length > 0, conflicts: existingEvents };
    }

    const newStart = parseTime(newEventData.time);
    console.log('New event start time (minutes):', newStart);
    
    if (newStart === null) {
      return { hasConflict: false, conflicts: [] };
    }
    
    const newDuration = parseDuration(newEventData.duration);
    const newEnd = newStart + newDuration;
    console.log('New event duration:', newDuration, 'End time:', newEnd);

    const conflicts = [];
    
    for (const event of existingEvents) {
      const eventStart = parseTime(event.time);
      console.log(`Checking event "${event.title}":`, {
        time: event.time,
        startMinutes: eventStart,
        duration: event.duration
      });
      
      if (eventStart === null) {
        // Existing event is "All day"
        conflicts.push(event);
        continue;
      }
      
      const eventDuration = parseDuration(event.duration);
      const eventEnd = eventStart + eventDuration;
      
      console.log(`Event "${event.title}" range: ${eventStart} - ${eventEnd}`);
      console.log(`New event range: ${newStart} - ${newEnd}`);
      
      // Check if times overlap
      if (newStart < eventEnd && eventStart < newEnd) {
        console.log('CONFLICT DETECTED!');
        conflicts.push(event);
      }
    }

    console.log('Total conflicts found:', conflicts.length);

    return { 
      hasConflict: conflicts.length > 0, 
      conflicts 
    };
  };

  const handleAddEvent = () => {
    console.log('Add Event clicked!');
    console.log('Current form data:', newEvent);
    
    // Trim whitespace from inputs
    const trimmedTitle = newEvent.title?.trim() || '';
    const trimmedDate = newEvent.date?.trim() || '';
    const trimmedTime = newEvent.time?.trim() || '';
    
    console.log('Trimmed data:', { trimmedTitle, trimmedDate, trimmedTime });
    
    // Validate all required fields
    if (!trimmedTitle || !trimmedDate || !trimmedTime) {
      alert('Please fill in all required fields (Title, Date, and Time)');
      return;
    }
    
    const event = {
      id: Date.now(),
      title: trimmedTitle,
      date: trimmedDate,
      time: trimmedTime,
      duration: newEvent.duration || '1h'
    };
    
    console.log('Event to add:', event);
    
    // Check for conflicts before adding
    const conflictCheck = checkForConflicts(event);
    console.log('Conflict check result:', conflictCheck);
    
    if (conflictCheck.hasConflict) {
      console.log('Showing conflict modal');
      setConflictDetails({
        newEvent: event,
        conflicts: conflictCheck.conflicts
      });
      setShowConflictModal(true);
      return;
    }
    
    console.log('No conflicts, adding event');
    
    // Add to events list
    const updatedEvents = [...eventsList, event];
    setEventsList(updatedEvents);
    
    // Reset form
    setNewEvent({ title: '', date: '', time: '', duration: '1h' });
    setShowAddEvent(false);
  };

  const confirmAddEventWithConflict = () => {
    if (conflictDetails) {
      const updatedEvents = [...eventsList, conflictDetails.newEvent];
      setEventsList(updatedEvents);
      setNewEvent({ title: '', date: '', time: '', duration: '1h' });
      setShowAddEvent(false);
      setShowConflictModal(false);
      setConflictDetails(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-bold text-gray-800">
                {monthNames[currentDate.getMonth()].slice(0, 3)}' {currentDate.getFullYear()}
              </h1>
              <div className="flex gap-2">
                <button 
                  onClick={() => navigateMonth(-1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => navigateMonth(1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            <button 
              onClick={handleAddEventClick}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
            >
              Add event
            </button>
          </div>
          <p className="text-gray-600 mt-2">
            Here all your planned events. You will find information for each event as well you can planned new one.
          </p>
        </div>

        {/* Calendar Grid */}
        <div className="p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-4 mb-4">
            {dayNames.map((day, idx) => (
              <div 
                key={day} 
                className={`text-center font-semibold text-sm ${
                  idx === 5 ? 'text-red-500' : 'text-gray-600'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-4">
            {calendarDays.map((dayData, idx) => {
              if (!dayData) {
                return <div key={`empty-${idx}`} className="h-32" />;
              }

              const { day, date, dateStr, events: dayEvents } = dayData;
              const hasConflict = hasConflicts(dayEvents);
              const todayHighlight = isToday(date);
              const selectedHighlight = isSelected(dateStr);
              const fridayHighlight = isFriday(date);

              return (
                <div 
                  key={dateStr}
                  onClick={() => handleDayClick(dateStr)}
                  className={`min-h-32 border rounded-lg p-3 transition-all cursor-pointer ${
                    selectedHighlight 
                      ? 'bg-green-50 border-green-400 border-2 shadow-lg' 
                      : todayHighlight 
                        ? 'bg-blue-50 border-blue-300' 
                        : 'bg-white border-gray-200 hover:shadow-md hover:border-gray-300'
                  } ${fridayHighlight && !todayHighlight && !selectedHighlight ? 'border-t-4 border-t-red-400' : ''}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${
                      selectedHighlight 
                        ? 'text-green-600' 
                        : todayHighlight 
                          ? 'text-blue-600' 
                          : fridayHighlight 
                            ? 'text-red-500' 
                            : 'text-gray-800'
                    }`}>
                      {String(day).padStart(2, '0')}
                    </span>
                    {hasConflict && (
                      <AlertCircle className="w-4 h-4 text-orange-500" title="Time conflicts detected" />
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((event) => {
                      const eventConflicts = hasConflicts(dayEvents);
                      const isConflicting = eventConflicts && dayEvents.filter(e => {
                        const parseTime = (timeStr) => {
                          if (timeStr === "All day") return null;
                          const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
                          if (!match) return null;
                          let hours = parseInt(match[1]);
                          const minutes = parseInt(match[2]);
                          const period = match[3].toUpperCase();
                          if (period === 'PM' && hours !== 12) hours += 12;
                          if (period === 'AM' && hours === 12) hours = 0;
                          return hours * 60 + minutes;
                        };
                        const parseDuration = (durStr) => {
                          if (durStr === "all-day") return 1440;
                          const hours = durStr.match(/(\d+)h/);
                          const minutes = durStr.match(/(\d+)m/);
                          return (hours ? parseInt(hours[1]) * 60 : 0) + (minutes ? parseInt(minutes[1]) : 0);
                        };
                        const start1 = parseTime(event.time);
                        const start2 = parseTime(e.time);
                        if (start1 === null || start2 === null || e.id === event.id) return false;
                        const end1 = start1 + parseDuration(event.duration);
                        const end2 = start2 + parseDuration(e.duration);
                        return start1 < end2 && start2 < end1;
                      }).length > 0;

                      return (
                        <div 
                          key={event.id}
                          className={`text-xs p-1.5 rounded transition-colors ${
                            isConflicting 
                              ? 'bg-orange-100 border-l-2 border-orange-500 hover:bg-orange-200' 
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                          title={isConflicting ? '⚠️ Time conflict detected!' : ''}
                        >
                          <div className="font-semibold text-gray-800 truncate flex items-center gap-1">
                            {isConflicting && <AlertCircle className="w-3 h-3 text-orange-600 flex-shrink-0" />}
                            {event.title}
                          </div>
                          <div className="text-gray-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {event.time}
                          </div>
                        </div>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <button 
                        className="text-xs text-gray-500 hover:text-gray-700 underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        And {dayEvents.length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="px-6 pb-6 flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-50 border-2 border-blue-300 rounded"></div>
            <span>Today</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-50 border-2 border-green-400 rounded"></div>
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-t-4 border-t-red-400 border border-gray-200 rounded"></div>
            <span>Friday</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-orange-500" />
            <span>Time Conflicts</span>
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Add New Event</h2>
              <button 
                onClick={() => setShowAddEvent(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Team Meeting"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time *
                </label>
                <select
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  required
                >
                  <option value="">-- Select time --</option>
                  <option value="All day">All day</option>
                  <option value="12:00 AM">12:00 AM</option>
                  <option value="12:30 AM">12:30 AM</option>
                  <option value="1:00 AM">1:00 AM</option>
                  <option value="1:30 AM">1:30 AM</option>
                  <option value="2:00 AM">2:00 AM</option>
                  <option value="2:30 AM">2:30 AM</option>
                  <option value="3:00 AM">3:00 AM</option>
                  <option value="3:30 AM">3:30 AM</option>
                  <option value="4:00 AM">4:00 AM</option>
                  <option value="4:30 AM">4:30 AM</option>
                  <option value="5:00 AM">5:00 AM</option>
                  <option value="5:30 AM">5:30 AM</option>
                  <option value="6:00 AM">6:00 AM</option>
                  <option value="6:30 AM">6:30 AM</option>
                  <option value="7:00 AM">7:00 AM</option>
                  <option value="7:30 AM">7:30 AM</option>
                  <option value="8:00 AM">8:00 AM</option>
                  <option value="8:30 AM">8:30 AM</option>
                  <option value="9:00 AM">9:00 AM</option>
                  <option value="9:30 AM">9:30 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="12:30 PM">12:30 PM</option>
                  <option value="1:00 PM">1:00 PM</option>
                  <option value="1:30 PM">1:30 PM</option>
                  <option value="2:00 PM">2:00 PM</option>
                  <option value="2:30 PM">2:30 PM</option>
                  <option value="3:00 PM">3:00 PM</option>
                  <option value="3:30 PM">3:30 PM</option>
                  <option value="4:00 PM">4:00 PM</option>
                  <option value="4:30 PM">4:30 PM</option>
                  <option value="5:00 PM">5:00 PM</option>
                  <option value="5:30 PM">5:30 PM</option>
                  <option value="6:00 PM">6:00 PM</option>
                  <option value="6:30 PM">6:30 PM</option>
                  <option value="7:00 PM">7:00 PM</option>
                  <option value="7:30 PM">7:30 PM</option>
                  <option value="8:00 PM">8:00 PM</option>
                  <option value="8:30 PM">8:30 PM</option>
                  <option value="9:00 PM">9:00 PM</option>
                  <option value="9:30 PM">9:30 PM</option>
                  <option value="10:00 PM">10:00 PM</option>
                  <option value="10:30 PM">10:30 PM</option>
                  <option value="11:00 PM">11:00 PM</option>
                  <option value="11:30 PM">11:30 PM</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <select
                  value={newEvent.duration}
                  onChange={(e) => setNewEvent({...newEvent, duration: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="15m">15 minutes</option>
                  <option value="30m">30 minutes</option>
                  <option value="45m">45 minutes</option>
                  <option value="1h">1 hour</option>
                  <option value="1h 15m">1 hour 15 minutes</option>
                  <option value="1h 30m">1 hour 30 minutes</option>
                  <option value="1h 45m">1 hour 45 minutes</option>
                  <option value="2h">2 hours</option>
                  <option value="2h 30m">2 hours 30 minutes</option>
                  <option value="3h">3 hours</option>
                  <option value="4h">4 hours</option>
                  <option value="all-day">All day</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewEvent({ title: '', date: '', time: '', duration: '1h' });
                    setShowAddEvent(false);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleAddEvent}
                  className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold"
                >
                  Add Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Conflict Warning Modal */}
      {showConflictModal && conflictDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[100]" onClick={() => {
          setShowConflictModal(false);
          setConflictDetails(null);
        }}>
          <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-orange-100 rounded-full flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-800">⚠️ Time Conflict Detected!</h2>
                <p className="text-sm text-gray-600 mt-1">
                  The event you're trying to add conflicts with existing events.
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowConflictModal(false);
                  setConflictDetails(null);
                }}
                className="p-1 hover:bg-gray-100 rounded flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 mb-4">
              <div className="font-semibold text-blue-900 mb-1">📅 New Event:</div>
              <div className="text-sm text-blue-800">
                <div className="font-medium">{conflictDetails.newEvent.title}</div>
                <div className="flex items-center gap-1 text-xs mt-1">
                  <Clock className="w-3 h-3" />
                  {conflictDetails.newEvent.time} • {conflictDetails.newEvent.duration}
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-3 mb-4">
              <div className="font-semibold text-orange-900 mb-2">⚠️ Conflicts with ({conflictDetails.conflicts.length}):</div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {conflictDetails.conflicts.map((event) => (
                  <div key={event.id} className="bg-white rounded p-2 text-sm border-2 border-orange-200">
                    <div className="font-medium text-gray-800">{event.title}</div>
                    <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                      <Clock className="w-3 h-3" />
                      {event.time} • {event.duration}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConflictModal(false);
                  setConflictDetails(null);
                }}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmAddEventWithConflict}
                className="flex-1 px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-semibold shadow-lg"
              >
                Add Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarApp;




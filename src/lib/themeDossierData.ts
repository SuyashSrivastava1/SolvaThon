export interface ProblemStatementDossier {
  psNumber: number;
  psCode: string; // e.g. "PS 01" or "PS 13"
  title: string;
  type: string;
  problemStatement: string[];
  challengeToStudents: string[];
  possibleSolutionDirections: string[];
  expectedSystemOutput?: string[];
  boundaryAndScope: string[];
}

export interface ThemeDossier {
  number: number;
  title: string;
  subtitle: string;
  rationale: string;
  inThisTheme: { psCode: string; title: string }[];
  statements: ProblemStatementDossier[];
}

export const themeDossiers: { [themeNum: number]: ThemeDossier } = {
  1: {
    number: 1,
    title: "SMART ASSET TRACKING, LOGISTICS AND MOBILITY",
    subtitle: "Connecting belongings, recovery services and essential campus transport through secure, trackable workflows.",
    rationale: "This theme brings together the movement and recovery of personal assets and people. It covers temporary luggage storage, lost-and-found recovery, and coordinated medical transport to hostel locations.",
    inThisTheme: [
      { psCode: "PS 01", title: "Hostel Luggage Deposit, Storage and Retrieval System" },
      { psCode: "PS 02", title: "FindX: AI-Powered Smart Asset Discovery and Recovery System for Hostels" },
      { psCode: "PS 03", title: "Smart Ambulance Drop-Off and Medical Transport Coordination System" },
    ],
    statements: [
      {
        psNumber: 1,
        psCode: "PS 01",
        title: "Hostel Luggage Deposit, Storage and Retrieval System",
        type: "Software + Hardware",
        problemStatement: [
          "Students staying in VIT Chennai hostels may need to temporarily store their luggage and personal belongings during semester breaks, vacations or room changes. Manual identification, token-based systems and unorganized storage can result in misplaced luggage, difficulty identifying ownership, delays during retrieval and inconvenience when multiple students collect their belongings simultaneously.",
          "A smart luggage management solution is required to simplify luggage identification, provide secure storage tracking and enable students to retrieve their belongings quickly without confusion.",
        ],
        challengeToStudents: [
          "Design and develop a smart luggage deposit and retrieval system that enables students to register their belongings, receive a unique identification token and identify their assigned storage location. The solution should make the deposit and retrieval process faster, more secure and convenient for both students and hostel staff.",
        ],
        possibleSolutionDirections: [
          "QR-code or RFID-based luggage identification and tracking.",
          "Digital tokens linked to student identification.",
          "Automated storage-slot allocation based on luggage size and availability.",
          "Mobile or web application for checking luggage deposit and retrieval status.",
          "OTP-based or student-ID-based ownership verification.",
          "Optional biometric verification for additional security.",
          "Smart locker prototypes with electronic locking mechanisms.",
          "Notifications when luggage is ready for collection.",
          "A dashboard displaying occupied and available storage spaces.",
          "Digital records of luggage deposits, collections and pending retrievals.",
        ],
        boundaryAndScope: [
          "Focus on luggage identification, temporary storage, ownership verification and retrieval. Teams may use software-based registration, QR/RFID identification, hardware-based storage systems or a combination of these approaches. The prototype should demonstrate the complete deposit and retrieval process without requiring integration with actual VIT administrative systems.",
        ],
      },
      {
        psNumber: 2,
        psCode: "PS 02",
        title: "FindX: AI-Powered Smart Asset Discovery and Recovery System for Hostels",
        type: "Software + Hardware (AI/ML and IoT Optional)",
        problemStatement: [
          "In large residential campuses such as VIT Chennai, students frequently use shared facilities such as libraries, study areas, cafeterias, sports facilities, recreational spaces, laundry areas and hostel common rooms. During their daily activities, students may accidentally leave behind personal belongings such as laptops, chargers, identity-card holders, water bottles, umbrellas, headphones, calculators, books and other frequently used items.",
          "Identifying the rightful owners of recovered belongings, locating misplaced items and coordinating their safe return can become challenging, particularly when items are reported or deposited at different locations across the campus. Conventional lost-and-found registers and basic reporting mechanisms largely depend on manual descriptions and human verification, which may result in delayed identification, incorrect matching, duplicate claims and difficulties in tracking the movement of recovered belongings.",
          "An intelligent lost-and-found asset management solution is required to automate item identification, facilitate accurate matching between lost and recovered belongings, verify ownership securely and streamline the recovery process.",
          "The proposed solution should leverage emerging technologies such as Artificial Intelligence (AI), Machine Learning (ML), Computer Vision and suitable identification technologies to provide an efficient, secure and transparent lost-and-found management mechanism for residential campuses.",
        ],
        challengeToStudents: [
          "Design and develop an AI-powered smart asset discovery and recovery system that enables students to report lost belongings, register recovered items, identify potential matches and securely retrieve their belongings.",
          "The proposed system should demonstrate how intelligent image processing, object-feature identification, contextual matching and secure ownership verification can be integrated to improve the accuracy and efficiency of the recovery process.",
          "The solution should minimise manual intervention, prevent unauthorised claims and provide a systematic mechanism for tracking recovered belongings from the point of discovery to their successful return to the rightful owner.",
        ],
        possibleSolutionDirections: [
          "Students may explore the following approaches:",
          "AI-based visual identification: Develop computer-vision mechanisms to identify and classify recovered belongings using uploaded photographs.",
          "Intelligent lost-and-found matching: Implement AI/ML-based matching techniques that compare item descriptions, visual characteristics, categories and other available information.",
          "Distinctive object identification: Explore visual fingerprints, object attributes, QR codes, RFID, NFC or other suitable identification technologies.",
          "Smart item registration: Provide a digital platform for registering lost and recovered belongings with relevant descriptions, photographs, timestamps and discovery locations.",
          "Location-aware identification: Record the location where an item was reported lost or recovered to improve matching accuracy.",
          "Context-aware matching: Develop an intelligent mechanism that ranks potential matches using item characteristics, location, time and other relevant parameters.",
          "Secure ownership verification: Implement OTP-based, student-credential-based or multi-factor authentication mechanisms before releasing recovered belongings.",
          "Fraudulent claim prevention: Develop mechanisms to identify duplicate, suspicious or conflicting ownership claims.",
          "Digital chain-of-custody management: Maintain secure records of item collection, transfer, storage and handover to ensure accountability.",
          "Smart recovery kiosks: Develop a prototype kiosk or collection station that facilitates item registration, identification and secure temporary storage.",
          "Automated notifications: Notify students when a potentially matching recovered item is identified.",
          "Centralised monitoring dashboard: Provide a dashboard for authorised hostel or campus personnel to monitor lost, recovered, claimed and unclaimed belongings.",
          "Analytics and reporting: Generate reports on frequently misplaced items, commonly affected locations, recovery rates and average recovery time.",
        ],
        boundaryAndScope: [
          "The proposed solution should focus on intelligent identification, matching, ownership verification, location recording and recovery of misplaced personal belongings within hostel and common-campus facilities.",
          "Teams may develop software-based solutions, AI/ML models, computer-vision systems, hardware-based identification mechanisms, smart recovery kiosks or integrated hardware-software solutions.",
          "The prototype should demonstrate the complete workflow, including:",
          "Registration of a lost belonging.",
          "Registration or identification of a recovered belonging.",
          "Intelligent matching of lost and recovered items.",
          "Notification of potential matches.",
          "Verification of rightful ownership.",
          "Secure handover and confirmation of successful recovery.",
          "Teams may use simulated student records, sample images, synthetic datasets, miniature collection stations and simulated campus locations. Actual integration with VIT Chennai administrative systems is not mandatory.",
          "The solution must ensure appropriate data privacy, access control and protection of student information. Sensitive student details must not be publicly exposed. The system must not release recovered belongings without appropriate ownership verification.",
        ],
      },
      {
        psNumber: 3,
        psCode: "PS 03",
        title: "Smart Ambulance Drop-Off and Medical Transport Coordination System",
        type: "Software + IoT (Optional)",
        problemStatement: [
          "Students returning from medical treatment or hospital visits through the hostel ambulance service may be dropped at locations that require them to walk back to their hostels, even when their medical condition or temporary mobility difficulties make walking inconvenient or difficult.",
          "In some situations, ambulance personnel may not have clear information about the student's hostel block or specific drop-off requirements. Communication gaps between the medical centre, ambulance personnel and hostel wardens may also delay the arrangement of appropriate assistance.",
          "A coordinated solution is required to ensure that students requiring medical transport support are dropped at suitable locations near their respective hostel blocks and receive appropriate assistance when necessary.",
        ],
        challengeToStudents: [
          "Design and develop a smart ambulance drop-off and medical transport coordination system that helps coordinate transportation requirements based on a student's hostel location and mobility needs.",
          "The solution should establish an effective communication mechanism between the medical centre, ambulance personnel and hostel wardens, enabling appropriate drop-off arrangements and tracking of assistance requests.",
        ],
        possibleSolutionDirections: [
          "Digital ambulance request and drop-off coordination platform.",
          "Hostel-block-wise drop-off location mapping.",
          "A mechanism to identify students who require assistance with mobility.",
          "Communication system between the medical centre, ambulance personnel and hostel wardens.",
          "Digital notification of a student's expected arrival and designated drop-off location.",
          "Tracking of ambulance drop-off requests and their completion status.",
          "Location-based guidance for ambulance personnel to identify suitable hostel drop-off points.",
          "Mechanism for hostel staff or designated personnel to acknowledge and confirm assistance arrangements.",
          "Dashboard displaying active requests, assigned assistance personnel and completed drop-offs.",
          "Optional GPS-based location sharing for coordination.",
          "Digital records of transport requests and their completion status.",
        ],
        boundaryAndScope: [
          "Focus on coordinating medical transport requests, appropriate hostel-block drop-off locations and assistance arrangements for students with mobility difficulties.",
          "The prototype should demonstrate the coordination and communication workflow using sample data or simulated locations. Access to actual medical records or integration with institutional ambulance systems is not mandatory.",
          "The system must protect student medical and mobility information through appropriate access restrictions. It is not expected to control actual ambulance operations, make medical decisions or replace emergency medical procedures.",
        ],
      },
    ],
  },

  2: {
    number: 2,
    title: "INTELLIGENT INFRASTRUCTURE, FACILITY MANAGEMENT AND EMERGENCY PREPAREDNESS",
    subtitle: "Making hostel infrastructure easier to inspect, maintain, monitor and prepare for adverse conditions.",
    rationale: "These statements focus on the condition and operation of shared hostel infrastructure: identifying defects, maintaining clean and functional facilities, and preparing drainage systems for monsoon conditions.",
    inThisTheme: [
      { psCode: "PS 04", title: "AI-Powered Smart Hostel Infrastructure Inspection, Maintenance Monitoring and Management System" },
      { psCode: "PS 05", title: "Hostel Cleanliness, Water Conservation and Shared-Facility Management System" },
      { psCode: "PS 06", title: "Smart Hostel Drainage Inspection and Monsoon Preparedness Management System" },
    ],
    statements: [
      {
        psNumber: 4,
        psCode: "PS 04",
        title: "AI-Powered Smart Hostel Infrastructure Inspection, Maintenance Monitoring and Management System",
        type: "Software + Artificial Intelligence / Computer Vision (Hardware Optional)",
        problemStatement: [
          "Hostel buildings comprise frequently used infrastructure, including staircases, steps, corridors, rooms, restrooms, balconies, flooring and other common facilities. Continuous usage, ageing and environmental conditions can result in cracks, fractures, damaged tiles, chipped surfaces, wall defects and other forms of physical deterioration. Identifying, documenting and addressing these issues through manual inspections and conventional complaint-management processes can be time-consuming, and minor defects may remain unnoticed until they develop into more serious maintenance concerns.",
          "Although students can report maintenance complaints through the existing VHelp platform using QR codes placed at hostel locations, an integrated mechanism is required to proactively identify infrastructure defects, monitor reported issues, assign maintenance responsibilities, track repair progress and verify successful resolution.",
          "A unified AI-powered solution is therefore required to combine computer-vision-based infrastructure inspection with centralized hostel maintenance monitoring and management. The proposed system should enable users to capture or upload photographs of hostel infrastructure, automatically detect and classify visible cracks and surface defects, identify the affected locations, categorize defects based on their severity and generate digital inspection reports. These identified defects, along with student-reported complaints, should be converted into actionable maintenance requests that can be assigned to appropriate maintenance personnel.",
          "The system should provide hostel authorities with a centralized dashboard to monitor identified defects and maintenance complaints, notify responsible personnel, track maintenance activities, receive completion evidence, verify the resolution of reported issues and generate analytical reports. It should also support historical inspection records, recurring-defect monitoring and escalation of delayed or unresolved maintenance requests.",
          "The overall objective is to develop an intelligent, integrated and proactive hostel infrastructure inspection and maintenance management solution that improves infrastructure monitoring, facilitates timely maintenance, supports preventive maintenance planning and contributes to a safer and more comfortable hostel environment.",
        ],
        challengeToStudents: [
          "Develop a working prototype that integrates AI-based infrastructure defect detection with a centralized hostel maintenance monitoring and management system.",
          "The prototype should demonstrate the complete workflow, starting from infrastructure inspection or complaint registration through defect identification, classification, maintenance assignment, progress monitoring and verified resolution.",
        ],
        possibleSolutionDirections: [
          "Develop an AI-powered mobile application or web platform for hostel infrastructure inspection and maintenance management.",
          "Use computer-vision and image-processing techniques to detect visible cracks, fractures, damaged tiles, chipped surfaces, wall defects and other infrastructure abnormalities.",
          "Allow users to capture or upload photographs and video footage of hostel infrastructure using mobile phones or cameras.",
          "Explore AI-based object detection, image classification and image segmentation techniques to identify and highlight damaged areas.",
          "Classify detected defects according to their type and optionally categorize their severity as Low, Medium or High.",
          "Record the hostel block, floor, room number or specific infrastructure location associated with each identified defect or maintenance complaint.",
          "Generate digital inspection reports containing photographs, defect categories, location details, detection dates and inspection information.",
          "Integrate AI-identified defects and student-reported complaints into a centralized maintenance management dashboard.",
          "Categorize maintenance requests based on issue type, location and priority, and assign them to appropriate maintenance personnel or teams.",
          "Notify assigned personnel and provide an interface to acknowledge tasks and update their status, such as Assigned, In Progress, On Hold and Resolved.",
          "Allow maintenance personnel to upload before-and-after photographs and completion details as evidence of the work performed.",
          "Enable hostel authorities or designated personnel to verify completed maintenance activities before closing requests.",
          "Provide an option for students to confirm whether reported maintenance issues have been resolved satisfactorily.",
          "Implement escalation mechanisms for delayed, unattended or unsatisfactory maintenance requests.",
          "Develop dashboards and analytical reports covering identified defects, pending maintenance requests, resolution time, recurring infrastructure problems and maintenance performance.",
          "Maintain historical inspection and maintenance records to monitor recurring defects and changes in infrastructure conditions.",
          "Explore optional mobile-camera-based periodic inspections, image comparisons, sensor-based monitoring and automated alerts for newly identified or worsening defects.",
        ],
        boundaryAndScope: [
          "The proposed solution should combine AI-based identification of visible infrastructure defects with maintenance complaint tracking, task assignment, progress monitoring and resolution verification.",
          "The solution should complement the existing VHelp complaint-registration facility rather than duplicate it.",
          "Actual VHelp API access or integration with university administration systems is not mandatory. Simulated complaint data and sample workflows are acceptable.",
          "Students may use publicly available datasets, sample hostel photographs, simulated images or a suitable miniature infrastructure model to demonstrate defect detection.",
          "Teams may develop AI/ML models, image-processing solutions, mobile applications, web-based dashboards or combinations of these technologies.",
          "Hardware integration and physical sensors are optional.",
          "The prototype should demonstrate an end-to-end workflow from defect identification or complaint registration to verified maintenance resolution.",
          "AI-generated defect classifications and severity levels should be treated as preliminary inspection assistance. Final safety assessments and maintenance decisions must be verified by authorized facilities or technical personnel.",
        ],
      },
      {
        psNumber: 5,
        psCode: "PS 05",
        title: "Hostel Cleanliness, Water Conservation and Shared-Facility Management System",
        type: "Hardware + Software",
        problemStatement: [
          "Maintaining cleanliness and preventing water wastage in shared hostel facilities such as washrooms, drinking-water areas, corridors, common rooms and dining areas are important challenges. Issues such as overflowing dustbins, delayed cleaning, wet floors, taps left open, faulty taps, leaking pipelines and toilet flush systems that continue running can affect hygiene, student convenience and water conservation.",
          "A system is required to monitor the condition of shared facilities, identify cleanliness and water-wastage issues, notify the responsible housekeeping or maintenance personnel and track whether the reported issues have been addressed.",
        ],
        challengeToStudents: [
          "Develop a prototype that demonstrates how cleanliness-related issues and water wastage in shared hostel facilities can be identified, reported or monitored. The system should notify the responsible housekeeping or maintenance staff, allow them to acknowledge and update the status of assigned tasks, and provide a mechanism to confirm that the issue has been resolved.",
        ],
        possibleSolutionDirections: [
          "Develop a digital platform to monitor the cleanliness status of shared hostel facilities.",
          "Use QR codes, manual inspections, student reports or image-processing techniques to identify cleanliness-related issues.",
          "Explore smart-bin mechanisms using fill-level sensors to identify overflowing dustbins.",
          "Use water-flow sensors or simulated readings to identify taps left open, faulty taps and leaking pipelines.",
          "Explore mechanisms to identify toilet flush systems that continue running and cause unnecessary water wastage.",
          "Use moisture sensors or image processing to identify wet floors and other potentially unsafe conditions.",
          "Generate alerts when a cleanliness or water-wastage issue is identified.",
          "Notify the responsible housekeeping or maintenance staff with the issue type, location and priority.",
          "Provide a staff interface to acknowledge assigned tasks and update their progress.",
          "Allow staff to upload completion photographs or enter work-completion details.",
          "Enable designated hostel authorities or users to verify whether the cleanliness issue has been addressed or the water wastage has stopped.",
          "Maintain issue history and generate reports on recurring cleanliness problems, water wastage and response time.",
          "Explore optional automatic controls, such as water-flow shutoff mechanisms, where technically feasible.",
        ],
        boundaryAndScope: [
          "Focus on shared-facility cleanliness, water conservation, detection of common washroom faults and timely identification of cleaning requirements.",
          "Teams may develop manual reporting, software-based monitoring, sensor-based detection or a combination of these approaches.",
          "The prototype should demonstrate the proposed solution using a miniature washroom model, simulated environment, sample data or suitable hardware components.",
          "This problem focuses on cleanliness monitoring and water-wastage detection in shared facilities.",
          "Any automated water-control mechanism should be demonstrated safely using a low-voltage or miniature setup.",
        ],
      },
      {
        psNumber: 6,
        psCode: "PS 06",
        title: "Smart Hostel Drainage Inspection and Monsoon Preparedness Management System",
        type: "Software + Hardware + IoT (Optional)",
        problemStatement: [
          "During the rainy season, blocked drainage systems and inadequate preventive maintenance can cause water stagnation, localized flooding and inconvenience to hostel residents.",
          "Hostel authorities and maintenance teams need to inspect drainage systems across all blocks, identify vulnerable locations, clear existing blockages and track pending maintenance activities. However, managing inspection records, prioritizing urgent issues and monitoring the completion of maintenance work can be challenging when information is maintained manually.",
          "A centralized solution is required to support drainage inspection, identify potential water-stagnation risks and improve monsoon preparedness across hostel blocks.",
        ],
        challengeToStudents: [
          "Develop a smart system that helps hostel authorities and maintenance teams inspect drainage conditions, identify locations at risk of water stagnation, prioritize maintenance activities and track the completion of preventive work before and during the monsoon season.",
          "The solution should provide a systematic mechanism for recording inspections, identifying drainage-related issues and monitoring corrective actions.",
        ],
        possibleSolutionDirections: [
          "Block-wise digital drainage inspection and maintenance tracking system.",
          "Manual inspection checklists for recording drainage conditions.",
          "Prototype using water-level sensors to identify abnormal water accumulation.",
          "Drainage blockage reporting and tracking mechanism.",
          "QR-code-based identification of specific drainage inspection locations.",
          "Risk-identification dashboard using inspection records and reported issues.",
          "Risk prioritization based on previous water-stagnation locations and inspection history.",
          "Optional use of rainfall-related observations to identify vulnerable locations.",
          "Monsoon preparedness checklist covering drainage, water stagnation and other related infrastructure concerns.",
          "Alerts for urgent drainage issues and overdue maintenance activities.",
          "Reports showing inspected locations, pending work and completed maintenance.",
          "Digital records of recurring drainage issues for preventive maintenance planning.",
        ],
        boundaryAndScope: [
          "Focus on drainage inspection, identification of water-stagnation risks, maintenance prioritization and monsoon preparedness.",
          "Students may use simulated hostel block layouts, sample inspection records, manual data entry, sensor readings or a miniature drainage model.",
          "Actual campus drainage integration or physical modification of existing drainage infrastructure is not mandatory. The prototype should demonstrate inspection, prioritization and maintenance tracking rather than requiring physical modification of campus drainage systems.",
        ],
      },
    ],
  },

  3: {
    number: 3,
    title: "SUSTAINABLE RESOURCE, WATER AND WASTE MANAGEMENT",
    subtitle: "Using monitoring, analytics and appropriate automation to reduce avoidable resource loss.",
    rationale: "This theme addresses electricity consumption, water storage and availability, and food-waste measurement and disposal. It connects resource monitoring with practical conservation and operational planning.",
    inThisTheme: [
      { psCode: "PS 07", title: "Energy Conservation and Electricity Wastage Reduction in Hostels" },
      { psCode: "PS 08", title: "Hostel Water Availability and Tank-Level Monitoring System" },
      { psCode: "PS 09", title: "Dog Shelter Food-Waste Monitoring and Disposal System" },
    ],
    statements: [
      {
        psNumber: 7,
        psCode: "PS 07",
        title: "Energy Conservation and Electricity Wastage Reduction in Hostels",
        type: "Hardware + Software",
        problemStatement: [
          "Students staying in hostel rooms and using shared facilities may unintentionally waste electricity by leaving lights, fans and other electrical appliances switched on when they are not required. In common areas, corridors and shared spaces, electrical appliances may continue operating even when the areas are unoccupied.",
          "Unnecessary electricity consumption may increase energy costs and contribute to avoidable energy wastage. Without effective monitoring, students and hostel authorities may find it difficult to identify where and when electricity is being wasted.",
          "A smart solution is required to identify unnecessary electricity consumption and help students reduce energy wastage through intelligent monitoring, alerts and automation.",
        ],
        challengeToStudents: [
          "Design and develop a smart energy conservation solution that identifies unnecessary electricity usage in hostel rooms or shared facilities and encourages efficient energy consumption.",
          "The solution should demonstrate how technology can help students and hostel authorities monitor energy usage, identify wastage and promote efficient electricity consumption without affecting student comfort or convenience.",
        ],
        possibleSolutionDirections: [
          "Motion-based automatic lighting control using occupancy sensors.",
          "Smart switching systems for lights and fans.",
          "Energy monitoring using smart plugs or current sensors.",
          "Automated alerts when appliances are left running unnecessarily.",
          "Intelligent room-occupancy-based energy management.",
          "Manual or software-based recording and monitoring of electricity consumption.",
          "Mobile or web applications displaying estimated electricity consumption.",
          "Smart power-saving modes based on predefined schedules.",
          "Identification of unusual or excessive electricity consumption patterns.",
          "Comparison of electricity consumption across different rooms or shared facilities using available readings.",
          "Gamification systems encouraging students to adopt energy-saving habits.",
          "Centralized dashboards displaying energy consumption, wastage patterns and estimated savings.",
        ],
        boundaryAndScope: [
          "Focus on reducing unnecessary electricity consumption in hostel rooms and shared facilities. Teams may develop software-based monitoring, sensor-based automation or hybrid solutions.",
          "A working prototype can use low-voltage circuits, smart plugs, simulated energy readings or sample consumption data. Actual modification of hostel electrical installations is not required. Any electrical switching must include appropriate safety measures.",
        ],
      },
      {
        psNumber: 8,
        psCode: "PS 08",
        title: "Hostel Water Availability and Tank-Level Monitoring System",
        type: "Hardware + Software",
        problemStatement: [
          "Students staying in hostel buildings may experience inconvenience when water is unavailable or when water supply is interrupted unexpectedly. Water storage tanks may become empty or overflow when their levels are not monitored effectively.",
          "Students may not have timely information about water availability in their hostel blocks, making it difficult to plan their daily activities. Hostel authorities and maintenance personnel may also face difficulties monitoring multiple storage tanks and identifying potential water shortages or overflow situations.",
          "A smart solution is required to monitor water storage levels, identify potential shortages or overflow situations and provide timely information about water availability.",
        ],
        challengeToStudents: [
          "Design and develop a smart water-level monitoring and alert system that identifies the water level in hostel storage tanks and communicates water availability information to students or hostel maintenance personnel.",
          "The solution should help minimize water wastage, support effective water supply management and reduce inconvenience caused by unexpected water shortages.",
        ],
        possibleSolutionDirections: [
          "Ultrasonic or float-based water-level monitoring sensors.",
          "IoT-enabled tank-level monitoring using microcontrollers.",
          "Mobile or web dashboards displaying water availability.",
          "Automatic alerts for low-water and overflow conditions.",
          "Predictive estimation of remaining water availability based on consumption patterns.",
          "Smart pump automation with appropriate safety mechanisms.",
          "Monitoring multiple tanks through a centralized dashboard.",
          "Water consumption estimation and shortage prediction.",
          "Historical water-level monitoring and usage reports.",
          "Manual recording of tank levels and water availability through a digital interface.",
          "Identification of abnormal tank-level changes that may indicate leakage or supply issues.",
          "Notifications to hostel authorities and maintenance personnel regarding potential water shortages.",
        ],
        boundaryAndScope: [
          "Focus on water storage tank-level monitoring, water availability alerts and prevention of overflow or shortages. Teams may use manual data entry, software-based monitoring, sensor-based detection or a combination of these approaches.",
          "Students can demonstrate the system using a miniature water tank, sensors, sample data or simulated readings. Actual campus tank installation or institutional data integration is not required.",
        ],
      },
      {
        psNumber: 9,
        psCode: "PS 09",
        title: "Dog Shelter Food-Waste Monitoring and Disposal System",
        type: "Hardware + Software",
        problemStatement: [
          "Dog shelters prepare or receive food in quantities based on the number of dogs and their feeding requirements. Uneaten food, excess preparation and food spoilage can lead to unnecessary wastage and disposal challenges.",
          "Without systematic monitoring, shelter staff may find it difficult to estimate the quantity of food wasted, identify recurring wastage patterns and maintain records of food sent for disposal.",
          "A monitoring system is required to measure or record food waste, maintain disposal records and provide dashboard-based insights to improve food management and reduce unnecessary wastage at the shelter.",
        ],
        challengeToStudents: [
          "Design and develop a food-waste monitoring solution for a dog shelter that measures or records the quantity of leftover food collected for disposal and maintains digital records of food wastage.",
          "The solution should help shelter staff understand daily food wastage, identify patterns and make better decisions about food preparation and feeding quantities.",
        ],
        possibleSolutionDirections: [
          "Smart waste-collection bin using load cells and a weighing module to measure the quantity of food waste.",
          "Manual weight recording through a mobile or web application.",
          "Suitable sensors to monitor the bin's fill level and identify when it is nearly full.",
          "Microcontroller-based collection of sensor readings and transmission of data to a centralized dashboard.",
          "Digital recording of the date, time, weight of food waste and disposal status for each collection or disposal event.",
          "Alerts when the bin reaches its capacity or when waste remains uncollected beyond a configured period.",
          "Daily and weekly food-waste statistics, trends and estimated wastage per dog using recorded feeding and dog-count data where available.",
          "Separate tracking for uneaten food, spoiled food and other organic waste to support better waste segregation.",
          "Simple interface for staff to confirm waste collection and disposal, with timestamps for accountability.",
          "Dashboard displaying food prepared, food served, leftover food collected and food disposed of, wherever such data is available.",
          "Historical analysis to identify recurring wastage patterns and support better food preparation planning.",
        ],
        boundaryAndScope: [
          "Focus on measuring, tracking and reducing food wastage at a dog shelter, including monitoring the quantity of food waste sent for disposal.",
          "Teams may develop manual data-entry systems, software-based dashboards, sensor-based weighing solutions or a combination of these approaches.",
          "The prototype should demonstrate food-waste measurement or recording, data analysis and disposal tracking using sample data or a suitable model.",
          "It should not attempt to automate dog feeding, diagnose animal health conditions or replace authorized waste-disposal procedures. Any recommendation to reuse leftover food must consider hygiene, freshness and animal safety.",
        ],
      },
    ],
  },

  4: {
    number: 4,
    title: "HOSTEL SAFETY, COMPLIANCE AND INCIDENT INTELLIGENCE",
    subtitle: "Supporting safer hostel operations through emergency assistance, verified records and responsible decision support.",
    rationale: "The theme spans physical emergency readiness and hostel conduct governance. The two discipline-related statements are deliberately separated: PS 11 manages verified student-wise records and repeat violations; PS 12 analyses aggregate trends and preventive interventions without profiling individuals.",
    inThisTheme: [
      { psCode: "PS 10", title: "Hostel Fire Safety and Emergency Response Assistance System" },
      { psCode: "PS 11", title: "Hostel Disciplinary Violation Tracking and Repeat-Offender Identification System" },
      { psCode: "PS 12", title: "DisciplineX: AI-Powered Hostel Incident Intelligence and Preventive Analytics System" },
    ],
    statements: [
      {
        psNumber: 10,
        psCode: "PS 10",
        title: "Hostel Fire Safety and Emergency Response Assistance System",
        type: "Hardware + Software",
        problemStatement: [
          "Students staying in multi-storey hostel buildings may face difficulties responding quickly during emergencies such as fire outbreaks, smoke detection or electrical-related incidents. Students may not immediately know the safest evacuation route, the nearest emergency exit or the location of available fire safety equipment.",
          "In emergency situations, delayed warnings and lack of clear evacuation information may create confusion and increase risks to hostel occupants.",
          "A solution is required to improve emergency awareness, provide timely alerts and help students identify safe evacuation routes during emergency situations.",
        ],
        challengeToStudents: [
          "Design and develop a smart emergency assistance system that can identify potential fire-related hazards through suitable sensors or simulated inputs, notify hostel occupants and provide clear evacuation guidance.",
          "The solution should help students and hostel authorities respond quickly and safely during emergency situations through timely alerts, emergency information and evacuation assistance.",
        ],
        possibleSolutionDirections: [
          "Smoke and temperature sensor-based fire detection prototypes.",
          "Manual emergency alert activation through mobile applications or physical alert buttons.",
          "Real-time emergency alerts through mobile applications or connected displays.",
          "Digital hostel floor maps showing emergency exits and evacuation routes.",
          "Dynamic evacuation guidance based on the simulated location of a fire.",
          "Identification of alternative evacuation routes when a particular exit is blocked.",
          "Voice-based emergency instructions for students.",
          "Smart emergency indicators near hostel corridors and exits.",
          "Identification and digital mapping of nearby fire extinguishers and emergency equipment.",
          "Emergency notification mechanisms for hostel occupants and designated authorities.",
          "Centralized emergency monitoring dashboard displaying alerts and affected locations.",
          "Simulation of fire detection and evacuation scenarios for different hostel floors.",
        ],
        boundaryAndScope: [
          "Focus on early warning, emergency communication and evacuation assistance. Students should demonstrate the solution using a prototype or simulated hostel floor plan.",
          "The solution must not replace certified fire alarms, approved evacuation procedures or existing campus safety infrastructure. Any hardware-based demonstration should use safe, controlled inputs and must not involve actual fire or hazardous electrical conditions.",
        ],
      },
      {
        psNumber: 11,
        psCode: "PS 11",
        title: "Hostel Disciplinary Violation Tracking and Repeat-Offender Identification System",
        type: "Software",
        problemStatement: [
          "Hostel students are expected to follow the established hostel code of conduct, which defines various misconduct categories and corresponding disciplinary actions. These include late coming after outings, unauthorized absence, room swapping, failure to provide night attendance, ID-card violations and disturbances to hostel tranquillity.",
          "Currently, disciplinary incidents and actions may be maintained through physical registers and separate records. This makes it difficult for hostel authorities to identify repeat violations, track the disciplinary history of students and consistently determine the applicable action based on previous verified incidents.",
          "A centralized disciplinary monitoring system is required to digitize violation records, maintain student-wise disciplinary histories and identify repeat violations according to the established hostel code of conduct.",
        ],
        challengeToStudents: [
          "Design and develop an intelligent hostel disciplinary management system that records misconduct incidents, categorizes violations according to the hostel code of conduct and identifies repeated violations based on their historical records.",
          "The system should help authorized hostel authorities review previous incidents, identify repeat violations and determine the applicable disciplinary action according to institutional rules.",
        ],
        possibleSolutionDirections: [
          "Digital registration and categorization of hostel misconduct.",
          "Student-wise disciplinary history management.",
          "Automatic identification of first-time, second-time and repeated violations.",
          "Configurable disciplinary rules based on the hostel code of conduct.",
          "Automated identification of applicable actions for administrative review.",
          "Dashboard showing violation categories, student histories and pending cases.",
          "Alerts when a student reaches a predefined repeat-violation threshold.",
          "Generation of student-wise and block-wise disciplinary reports.",
          "Audit trail of disciplinary actions and administrative approvals.",
          "Role-based access control for authorized hostel authorities.",
          "Search and filtering of historical violation records.",
          "Identification of recurring violation patterns through data analytics.",
        ],
        boundaryAndScope: [
          "Focus on digitizing disciplinary records, identifying repeat violations and supporting consistent application of hostel rules.",
          "The system must use verified incident records and disciplinary rules provided by the institution. Access to student disciplinary information must be restricted to authorized hostel personnel.",
          "It must not independently determine guilt, impose fines or suspend students. All disciplinary decisions must remain with authorized hostel authorities",
        ],
      },
      {
        psNumber: 12,
        psCode: "PS 12",
        title: "DisciplineX: AI-Powered Hostel Incident Intelligence and Preventive Analytics System",
        type: "Software + Hardware",
        problemStatement: [
          "Hostel administrations handle various disciplinary incidents, such as late return after outings, unauthorised absence, disturbances, noise complaints, violations of hostel timings, and other breaches of hostel rules. Although these incidents are recorded, the information is often maintained across separate registers, spreadsheets, or digital systems.",
          "The lack of consolidated analytical mechanisms makes it difficult for hostel administrators to identify recurring incident patterns, understand when and where violations occur more frequently, detect unusual changes in incident trends, and evaluate the effectiveness of preventive measures.",
          "DisciplineX aims to develop an AI-powered Hostel Incident Intelligence and Preventive Analytics System that analyses historical and verified hostel disciplinary incident data to identify aggregate patterns, detect emerging trends, highlight unusual incident variations, and generate actionable preventive insights for hostel administrators.",
          "The system should help hostel authorities move beyond conventional incident recording towards data-driven preventive hostel management.",
        ],
        challengeToStudents: [
          "Students are required to design and develop an intelligent system capable of:",
          "Consolidating verified disciplinary incident records from different hostel blocks and categories.",
          "Identifying frequently reported incident categories and their distribution across hostel blocks, floors, locations, and time periods.",
          "Analysing temporal patterns, including daily, weekly, monthly, and time-of-day variations.",
          "Detecting unusual increases or changes in incident frequency using statistical or machine learning techniques.",
          "Identifying recurring aggregate incident patterns without predicting or labelling individual students as potential offenders.",
          "Forecasting possible changes in incident trends using historical data.",
          "Generating explainable analytical insights to help hostel administrators understand the factors contributing to observed patterns.",
          "Suggesting preventive measures or awareness initiatives based on identified trends.",
          "Evaluating whether implemented preventive measures have resulted in a reduction in reported incidents.",
          "Providing interactive dashboards and analytical reports to support administrative decision-making.",
        ],
        possibleSolutionDirections: [
          "Students may explore the following technical approaches:",
          "• Data Integration: Consolidation of verified incident records from CSV, Excel files, databases, or simulated data sources.",
          "• AI-Based Pattern Recognition: Identification of frequently occurring incident categories and recurring patterns across hostel blocks and time periods.",
          "• Temporal Analytics: Analysis of incident frequency based on dates, days of the week, time slots, and academic schedules.",
          "• Anomaly Detection: Application of Isolation Forest, statistical control limits, clustering, or other suitable techniques to identify unusual changes in incident patterns.",
          "• Predictive Analytics: Use of suitable time-series forecasting or machine learning models to estimate aggregate incident trends.",
          "• Explainable AI: Presentation of the reasons behind detected patterns and unusual variations using interpretable analytical methods.",
          "• Preventive Intelligence: Generation of data-supported suggestions such as targeted awareness campaigns, improved communication, or administrative monitoring of locations with recurring incidents.",
          "• Intervention Effectiveness Analysis: Comparison of incident trends before and after the implementation of preventive initiatives.",
          "• Visual Analytics: Interactive dashboards displaying incident distribution, trend analysis, anomaly alerts, forecasts, and intervention outcomes.",
          "• Students may use synthetic or simulated hostel incident datasets to demonstrate the complete workflow within the Solve-A-Thon timeframe.",
        ],
        expectedSystemOutput: [
          "The developed prototype should demonstrate the following outputs:",
          "• Aggregate incident statistics and category-wise distribution.",
          "• Hostel block-wise, location-wise, and time-wise incident analysis.",
          "• Identification of recurring incident patterns.",
          "• Alerts highlighting unusual changes in incident frequency.",
          "• Forecasts of aggregate incident trends.",
          "• Explainable insights into detected patterns.",
          "• Suggested preventive initiatives for administrative consideration.",
          "• Reports comparing incident trends before and after preventive interventions.",
        ],
        boundaryAndScope: [
          "The proposed system must operate within the following boundaries:",
          "• The system shall analyse verified historical incident records and authorised datasets.",
          "• Its primary focus shall be aggregate-level incident intelligence and preventive analytics, rather than student-wise disciplinary tracking.",
          "• It shall not predict, label, rank, or assign risk scores to individual students as potential offenders.",
          "• It shall not independently determine whether a student is guilty of a violation.",
          "• It shall not recommend or impose individual disciplinary penalties, fines, suspension, or other punitive actions.",
          "• All administrative decisions and preventive actions shall remain under the authority of designated hostel officials.",
          "• The system shall incorporate appropriate data privacy, access control, transparency, and audit mechanisms.",
          "• Analytical findings must be presented as decision-support information, not as conclusive evidence of misconduct.",
        ],
      },
    ],
  },

  5: {
    number: 5,
    title: "STUDENT ENGAGEMENT, WELLBEING AND DIGITAL HOSTEL EXPERIENCE",
    subtitle: "Strengthening belonging, participation and feedback through inclusive digital experiences.",
    rationale: "These statements support a connected hostel community through birthday recognition, structured activity feedback and a common platform for events and achievements.",
    inThisTheme: [
      { psCode: "PS 13", title: "Automated Student Birthday Wishes and Celebration Management System" },
      { psCode: "PS 14", title: "Smart Student Feedback and Hostel Activity Satisfaction Monitoring System" },
      { psCode: "PS 15", title: "Smart Hostel Events, Activities and Student Achievement Sharing Platform" },
    ],
    statements: [
      {
        psNumber: 13,
        psCode: "PS 13",
        title: "Automated Student Birthday Wishes and Celebration Management System",
        type: "Software",
        problemStatement: [
          "Creating a positive and welcoming hostel environment involves recognizing and celebrating students' special occasions. Birthdays are important personal occasions, and sending timely wishes can help students feel recognized, valued and connected to the hostel community.",
          "However, manually identifying students' birthdays and coordinating birthday wishes across different hostel blocks can be difficult, particularly when the student population is large.",
          "A digital solution is required to automate birthday reminders and personalized birthday greetings for hostel students. The system should help hostel authorities or designated student representatives manage birthday information, schedule greetings and ensure that students receive timely wishes through suitable communication channels.",
        ],
        challengeToStudents: [
          "Develop a prototype that demonstrates how birthday wishes can be automatically generated and delivered to hostel students on their birthdays.",
          "The system should maintain student birthday information, identify upcoming birthdays, generate personalized greetings and automatically send notifications or display birthday wishes through a common hostel communication platform.",
        ],
        possibleSolutionDirections: [
          "Develop a centralized birthday management platform for hostel students.",
          "Maintain student birthday details using sample data or authorized student records.",
          "Provide options to organize students based on hostel blocks, floors, rooms or batches.",
          "Automatically identify students whose birthdays fall on the current date.",
          "Generate personalized birthday greetings using predefined templates or AI-based message generation.",
          "Explore integration with email, SMS, WhatsApp APIs or application-based notifications.",
          "Display daily birthday notifications on a hostel dashboard or common digital display.",
          "Provide an option for hostel authorities or student representatives to schedule birthday wishes in advance.",
          "Allow students to send birthday greetings, messages or reactions to their hostel friends.",
          "Explore automated birthday posters or greeting cards with personalized names and messages.",
          "Maintain a record of birthday notifications sent and delivery status.",
          "Provide privacy settings that allow students to choose whether their birthdays are displayed publicly or shared privately.",
        ],
        boundaryAndScope: [
          "Focus on automating birthday identification, personalized greeting generation, scheduling and notification delivery for hostel students.",
          "Teams may develop a web application, mobile application or chatbot-based solution using sample student records and simulated notification services.",
          "Actual integration with university student databases or paid messaging platforms is not mandatory. Simulated notifications and sample student profiles are acceptable.",
          "The prototype should demonstrate automatic birthday identification, generation of personalized greetings and notification delivery.",
          "Student privacy and consent must be considered while collecting and displaying birthday information.",
        ],
      },
      {
        psNumber: 14,
        psCode: "PS 14",
        title: "Smart Student Feedback and Hostel Activity Satisfaction Monitoring System",
        type: "Software + Data Analytics",
        problemStatement: [
          "Sports activities, cultural events, competitions, recreational programmes and other hostel activities play an important role in improving student engagement and creating a positive hostel environment.",
          "Understanding students' opinions about these activities is essential for hostel authorities to plan better events, improve participation and identify areas that require attention. However, collecting feedback regularly and analyzing responses from a large number of students can be challenging when feedback is collected informally or manually.",
          "A digital solution is required to provide a simple and convenient mechanism for collecting student feedback on hostel activities and generating meaningful insights into student satisfaction.",
        ],
        challengeToStudents: [
          "Develop a prototype that demonstrates how hostel students can provide quick feedback on sports, cultural events, competitions and other hostel activities through a simple digital interface.",
          "The system should allow students to submit feedback using predefined options such as Happy, Excellent and No Comments, along with optional suggestions or comments.",
          "The solution should help hostel authorities monitor student satisfaction, identify popular activities, understand areas requiring improvement and use the collected feedback to enhance the overall Student Happiness Index.",
        ],
        possibleSolutionDirections: [
          "Develop a centralized digital feedback platform for hostel activities.",
          "Provide a simple and user-friendly feedback interface accessible through mobile phones or web applications.",
          "Use predefined feedback options such as:",
          "• 😊 Happy",
          "• 😍 Excellent",
          "• 😐 No Comments",
          "Provide separate feedback categories for sports, cultural events, recreational activities, competitions and other hostel programmes.",
          "Generate QR codes for individual events so that students can submit feedback immediately after participating.",
          "Allow students to provide optional comments, suggestions and improvement requests.",
          "Enable hostel authorities to create feedback forms for different activities and events.",
          "Generate event-wise, category-wise and date-wise feedback summaries.",
          "Develop dashboards to display student satisfaction levels using charts and graphical representations.",
          "Explore sentiment analysis or AI-based categorization of students' comments to identify common suggestions and concerns.",
          "Identify activities receiving positive feedback and those requiring improvement.",
          "Maintain historical feedback records to compare student satisfaction across different events and academic periods.",
          "Generate reports to support hostel authorities in planning future sports, cultural and recreational activities.",
          "Explore the development of an aggregate Student Happiness Index based on defined feedback parameters.",
        ],
        boundaryAndScope: [
          "Focus on collecting, analyzing and presenting student feedback related to hostel sports, cultural events, recreational activities and other student engagement programmes.",
          "Teams may develop a mobile application, web portal, QR-code-based feedback system or analytics dashboard.",
          "The prototype should demonstrate feedback collection, response analysis and generation of meaningful reports using sample or simulated student feedback data.",
          "Actual integration with university student databases or existing feedback platforms is not mandatory.",
          "The system should present feedback in an aggregated manner and protect individual student privacy. The Student Happiness Index should be calculated using clearly defined parameters rather than arbitrary ratings.",
        ],
      },
      {
        psNumber: 15,
        psCode: "PS 15",
        title: "Smart Hostel Events, Activities and Student Achievement Sharing Platform",
        type: "Software",
        problemStatement: [
          "Hostel students participate in various technical clubs, cultural activities, sports events, competitions, workshops and other extracurricular programmes throughout the academic year.",
          "These activities provide opportunities for students to develop their skills, showcase their talents, interact with fellow students and achieve recognition.",
          "However, information about club activities, event announcements, achievements, photographs and student experiences may be shared through different communication channels. As a result, students may miss important announcements, remain unaware of activities conducted by other clubs or have limited opportunities to showcase their achievements.",
          "A common digital platform is required to bring hostel-related club activities, event announcements, achievements and student experiences together in one place. The platform should encourage participation, improve communication and create a stronger sense of community among hostel students.",
        ],
        challengeToStudents: [
          "Develop a prototype that demonstrates how hostel students, club representatives and hostel authorities can share and access information about club activities, upcoming events, achievements, photographs and student experiences through a common digital platform.",
          "The system should allow authorized users to publish event announcements, share activity updates, showcase student achievements and encourage other students to participate in various activities.",
          "The solution should provide a common digital space that improves awareness, interaction and engagement among hostel students.",
        ],
        possibleSolutionDirections: [
          "Develop a centralized digital forum or mobile application for hostel club activities and student engagement.",
          "Provide separate categories for technical clubs, cultural activities, sports, competitions, workshops and other extracurricular events.",
          "Allow authorized club representatives to publish event announcements, schedules, posters and registration information.",
          "Provide a common calendar displaying upcoming hostel events and club activities.",
          "Enable students to view event details and register or express interest in participating.",
          "Allow authorized users to share photographs, videos and highlights of completed events.",
          "Provide a dedicated section to showcase student achievements, awards, competition results and individual or team accomplishments.",
          "Enable students to share their experiences, activity highlights and success stories.",
          "Provide options for students to like, react to or comment on approved posts.",
          "Generate notifications and reminders for upcoming events and important announcements.",
          "Provide search and filtering facilities to find activities based on clubs, event categories and dates.",
          "Include an approval mechanism for hostel authorities or designated moderators before announcements and public posts are displayed.",
          "Explore AI-based recommendations to suggest events and activities based on students' selected interests.",
          "Develop dashboards showing event participation, registrations, popular activities and student engagement.",
          "Maintain historical records of hostel events, club activities and student achievements.",
        ],
        boundaryAndScope: [
          "Focus on providing a common digital platform for sharing hostel club activities, event announcements, achievements, photographs and student experiences.",
          "Teams may develop a mobile application, web-based forum or integrated hostel community platform using sample student profiles and simulated event information.",
          "Actual integration with university club databases or existing student information systems is not mandatory.",
          "The prototype should demonstrate event publishing, information sharing, student participation, notifications and content moderation.",
          "Student photographs, personal information and achievements should be shared only with appropriate permission. The platform should include suitable moderation mechanisms to ensure that the shared content is appropriate for the hostel community.",
        ],
      },
    ],
  },
};

export function generateExactThemeDoc(themeNum: number): string {
  const dossier = themeDossiers[themeNum] || themeDossiers[1];

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const statementsHtml = dossier.statements
    .map((ps) => {
      return `
      <div style="page-break-before: always; margin-top: 24pt;">
        <!-- PS Header Table -->
        <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 1.5pt solid #000000; margin-bottom: 12pt;">
          <tr style="background-color: #f1f5f9;">
            <td style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; width: 80%;">
              THEME ${dossier.number} &nbsp;|&nbsp; ${escapeHtml(dossier.title)}
            </td>
            <td style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; text-align: center; width: 20%; background-color: #e2e8f0;">
              ${escapeHtml(ps.psCode)}
            </td>
          </tr>
        </table>

        <!-- Title & Track -->
        <h2 style="font-family: 'Times New Roman', Times, serif; font-size: 15pt; font-weight: bold; margin-bottom: 6pt; color: #000000;">
          ${escapeHtml(ps.title)}
        </h2>
        <p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; margin-bottom: 14pt; color: #1e3a8a;">
          TYPE &nbsp; ${escapeHtml(ps.type)}
        </p>

        <!-- 1. PROBLEM STATEMENT -->
        <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
          1. PROBLEM STATEMENT
        </h3>
        ${ps.problemStatement
          .map(
            (p) =>
              `<p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; text-align: justify; margin-bottom: 6pt;">${escapeHtml(
                p
              )}</p>`
          )
          .join("")}

        <!-- 2. CHALLENGE TO STUDENTS -->
        <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
          2. CHALLENGE TO STUDENTS
        </h3>
        ${ps.challengeToStudents
          .map(
            (p) =>
              `<p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; text-align: justify; margin-bottom: 6pt;">${escapeHtml(
                p
              )}</p>`
          )
          .join("")}

        <!-- 3. POSSIBLE SOLUTION DIRECTIONS -->
        <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
          3. POSSIBLE SOLUTION DIRECTIONS
        </h3>
        <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 10pt;">
          ${ps.possibleSolutionDirections
            .map((item) => {
              if (item.startsWith("•") || item.startsWith("Students may") || item.startsWith("Use predefined")) {
                return `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`;
              }
              return `<p style="margin: 3pt 0 3pt 18pt; text-indent: -12pt; text-align: justify;">&bull;&nbsp; ${escapeHtml(
                item
              )}</p>`;
            })
            .join("")}
        </div>

        <!-- 4. EXPECTED SYSTEM OUTPUT (If present) -->
        ${
          ps.expectedSystemOutput && ps.expectedSystemOutput.length > 0
            ? `
          <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
            4. EXPECTED SYSTEM OUTPUT
          </h3>
          <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 10pt;">
            ${ps.expectedSystemOutput
              .map((item) => `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`)
              .join("")}
          </div>
        `
            : ""
        }

        <!-- BOUNDARY AND SCOPE -->
        <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
          BOUNDARY AND SCOPE
        </h3>
        <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 14pt;">
          ${ps.boundaryAndScope
            .map((item) => {
              if (item.startsWith("•") || item.startsWith("The proposed system") || item.startsWith("Theme")) {
                return `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`;
              }
              return `<p style="margin: 3pt 0 3pt 18pt; text-indent: -12pt; text-align: justify;">&bull;&nbsp; ${escapeHtml(
                item
              )}</p>`;
            })
            .join("")}
        </div>
      </div>
    `;
    })
    .join("");

  return `
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>THEME ${dossier.number} - ${escapeHtml(dossier.title)}</title>
  <style>
    @page {
      size: 8.5in 11in;
      margin: 1.0in;
      mso-header-margin: 0.5in;
      mso-footer-margin: 0.5in;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      line-height: 1.45;
      color: #000000;
      background: #ffffff;
    }
    p {
      margin: 0 0 6pt 0;
    }
    table {
      border-collapse: collapse;
    }
  </style>
</head>
<body>
  <!-- Header Table / Banner exactly matching user document -->
  <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 1.5pt solid #000000; margin-bottom: 16pt; background-color: #f8fafc;">
    <tr>
      <td style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; text-align: center; line-height: 1.5;">
        <span style="font-size: 13pt;">THEME ${dossier.number} &nbsp; ${escapeHtml(dossier.title)}</span>
        <br/>
        <span style="font-size: 10.5pt; font-weight: normal; font-style: italic; color: #334155;">
          ${escapeHtml(dossier.subtitle)}
        </span>
      </td>
    </tr>
  </table>

  <!-- THEME RATIONALE -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    THEME RATIONALE
  </h3>
  <p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; text-align: justify; margin-bottom: 14pt;">
    ${escapeHtml(dossier.rationale)}
  </p>

  <!-- IN THIS THEME -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    IN THIS THEME
  </h3>
  <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.6; margin-bottom: 20pt;">
    ${dossier.inThisTheme
      .map(
        (item) =>
          `<p style="margin: 3pt 0;"><strong>${escapeHtml(item.psCode)}</strong> &nbsp; ${escapeHtml(item.title)}</p>`
      )
      .join("")}
  </div>

  <hr style="border: 0; border-top: 1.5pt solid #cbd5e1; margin: 20pt 0;" />

  <!-- Problem Statements -->
  ${statementsHtml}
</body>
</html>
`;
}

export function generateSinglePsDoc(themeNum: number, psNumber: number): string {
  const dossier = themeDossiers[themeNum] || themeDossiers[1];
  const ps = dossier.statements.find((s) => s.psNumber === psNumber) || dossier.statements[0];

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  return `
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(ps.psCode)}: ${escapeHtml(ps.title)}</title>
  <style>
    @page {
      size: 8.5in 11in;
      margin: 1.0in;
      mso-header-margin: 0.5in;
      mso-footer-margin: 0.5in;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      line-height: 1.45;
      color: #000000;
      background: #ffffff;
    }
    p {
      margin: 0 0 6pt 0;
    }
    table {
      border-collapse: collapse;
    }
  </style>
</head>
<body>
  <!-- PS Header Table -->
  <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 1.5pt solid #000000; margin-bottom: 12pt;">
    <tr style="background-color: #f1f5f9;">
      <td style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; width: 80%;">
        THEME ${dossier.number} &nbsp;|&nbsp; ${escapeHtml(dossier.title)}
      </td>
      <td style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; text-align: center; width: 20%; background-color: #e2e8f0;">
        ${escapeHtml(ps.psCode)}
      </td>
    </tr>
  </table>

  <!-- Title & Track -->
  <h2 style="font-family: 'Times New Roman', Times, serif; font-size: 15pt; font-weight: bold; margin-bottom: 6pt; color: #000000;">
    ${escapeHtml(ps.title)}
  </h2>
  <p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; margin-bottom: 14pt; color: #1e3a8a;">
    TYPE &nbsp; ${escapeHtml(ps.type)}
  </p>

  <!-- 1. PROBLEM STATEMENT -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    1. PROBLEM STATEMENT
  </h3>
  ${ps.problemStatement
    .map(
      (p) =>
        `<p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; text-align: justify; margin-bottom: 6pt;">${escapeHtml(
          p
        )}</p>`
    )
    .join("")}

  <!-- 2. CHALLENGE TO STUDENTS -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    2. CHALLENGE TO STUDENTS
  </h3>
  ${ps.challengeToStudents
    .map(
      (p) =>
        `<p style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; text-align: justify; margin-bottom: 6pt;">${escapeHtml(
          p
        )}</p>`
    )
    .join("")}

  <!-- 3. POSSIBLE SOLUTION DIRECTIONS -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    3. POSSIBLE SOLUTION DIRECTIONS
  </h3>
  <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 10pt;">
    ${ps.possibleSolutionDirections
      .map((item) => {
        if (item.startsWith("•") || item.startsWith("Students may") || item.startsWith("Use predefined")) {
          return `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`;
        }
        return `<p style="margin: 3pt 0 3pt 18pt; text-indent: -12pt; text-align: justify;">&bull;&nbsp; ${escapeHtml(
          item
        )}</p>`;
      })
      .join("")}
  </div>

  <!-- 4. EXPECTED SYSTEM OUTPUT (If present) -->
  ${
    ps.expectedSystemOutput && ps.expectedSystemOutput.length > 0
      ? `
    <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
      4. EXPECTED SYSTEM OUTPUT
    </h3>
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 10pt;">
      ${ps.expectedSystemOutput
        .map((item) => `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`)
        .join("")}
    </div>
  `
      : ""
  }

  <!-- BOUNDARY AND SCOPE -->
  <h3 style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase;">
    BOUNDARY AND SCOPE
  </h3>
  <div style="font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; margin-bottom: 14pt;">
    ${ps.boundaryAndScope
      .map((item) => {
        if (item.startsWith("•") || item.startsWith("The proposed system") || item.startsWith("Theme")) {
          return `<p style="margin: 3pt 0; text-align: justify;">${escapeHtml(item)}</p>`;
        }
        return `<p style="margin: 3pt 0 3pt 18pt; text-indent: -12pt; text-align: justify;">&bull;&nbsp; ${escapeHtml(
          item
        )}</p>`;
      })
      .join("")}
  </div>
</body>
</html>
`;
}

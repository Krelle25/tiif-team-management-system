INSERT INTO users (username, email, password, role)
VALUES
('Krelle25', 'kmeyersteffensen@gmail.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'admin'),
('Coach', 'coach@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'coach'),
('Bab', 'bab@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Asger', 'asger@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Oliver', 'oliver@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Stefan', 'stefan@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Danni', 'danni@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Nicas', 'nicas@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Phillip', 'phillip@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Skou', 'skou@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Mads', 'mads@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Krelle', 'krelle@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Lukas', 'lukas@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Robin', 'robin@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Casper Hansen', 'casper@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player'),
('Alex', 'alex@test.com', '$2b$10$MC1fTazmBHV8YbCgP0C3oOYAeAt.Ci.xerVLiLHICLhz8pP3U3jMC', 'player');


INSERT INTO events (title, description, type, event_date, created_by)
VALUES
('Wednesday Training', 'Possession and finishing drills.', 'training', '2026-05-20 18:30:00', (SELECT id FROM users WHERE username = 'Coach')),
('vs Orient GI', 'Match against Orient.', 'match', '2026-05-30 13:00:00', (SELECT id FROM users WHERE username = 'Coach')),
('vs DTU', 'Home match against DTU.', 'match', '2026-06-06 14:00:00', (SELECT id FROM users WHERE username = 'Coach'));


INSERT INTO event_attendance (user_id, event_id, status)
SELECT users.id, events.id, 'coming'
FROM users, events
WHERE events.title = 'vs Orient GI'
AND users.username IN (
    'Bab', 'Asger', 'Oliver', 'Stefan', 'Danni', 'Nicas',
    'Phillip', 'Skou', 'Mads', 'Krelle', 'Lukas', 'Robin',
    'Casper Hansen', 'Alex'
);


INSERT INTO match_lineup (event_id, user_id, position, squad_role)
SELECT events.id, users.id, lineup.position, lineup.squad_role
FROM (
    VALUES
    ('Lukas', 'GK', 'starter'),
    ('Phillip', 'LB', 'starter'),
    ('Skou', 'CB', 'starter'),
    ('Mads', 'CB', 'starter'),
    ('Krelle', 'RB', 'starter'),
    ('Danni', 'CM', 'starter'),
    ('Nicas', 'CM', 'starter'),
    ('Oliver', 'CAM', 'starter'),
    ('Asger', 'LW', 'starter'),
    ('Bab', 'ST', 'starter'),
    ('Stefan', 'RW', 'starter'),
    ('Robin', 'SUB', 'substitute'),
    ('Casper Hansen', 'SUB', 'substitute'),
    ('Alex', 'SUB', 'substitute')
) AS lineup(username, position, squad_role)
JOIN users ON users.username = lineup.username
JOIN events ON events.title = 'vs Orient GI';

INSERT INTO event_attendance (user_id, event_id, status)
SELECT users.id, events.id, 'not_coming'
FROM users, events
WHERE events.title = 'Wednesday Training'
AND users.username IN (
    'Robin', 'Casper Hansen', 'Alex'
);


INSERT INTO posts (title, content, created_by)
VALUES
('Matchday squad announced', 'The squad for Saturday has been selected. Meet at the clubhouse at 12:30.', (SELECT id FROM users WHERE username = 'Coach')),
('Training reminder', 'Remember running shoes and water bottles for Wednesday training.', (SELECT id FROM users WHERE username = 'Coach'));


INSERT INTO comments (post_id, user_id, content)
VALUES
((SELECT id FROM posts WHERE title = 'Matchday squad announced'), (SELECT id FROM users WHERE username = 'Bab'), 'Ready!'),
((SELECT id FROM posts WHERE title = 'Training reminder'), (SELECT id FROM users WHERE username = 'Asger'), 'See you there.');
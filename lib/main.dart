import 'dart:async';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() => runApp(MaterialApp(
      title: 'Lust Control',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: Colors.indigo),
      darkTheme: ThemeData(colorSchemeSeed: Colors.indigo, brightness: Brightness.dark),
      home: const Home(),
    ));

// Whole calendar days between two dates.
int daysBetween(DateTime a, DateTime b) => DateTime.utc(b.year, b.month, b.day)
    .difference(DateTime.utc(a.year, a.month, a.day))
    .inDays;

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> with WidgetsBindingObserver {
  SharedPreferences? prefs;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    load();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) setState(() {});
  }

  Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    if (p.getString('start') == null) {
      await p.setString('start', DateTime.now().toIso8601String());
    }
    setState(() => prefs = p);
  }

  int get days {
    final d = daysBetween(DateTime.parse(prefs!.getString('start')!), DateTime.now());
    return d < 0 ? 0 : d;
  }

  int get best {
    final saved = prefs!.getInt('best') ?? 0;
    return days > saved ? days : saved;
  }

  Future<void> restart() async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Start again?'),
        content: const Text('A slip does not erase your progress. Your best streak is kept.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(c, true), child: const Text('Start again')),
        ],
      ),
    );
    if (yes != true) return;
    await prefs!.setInt('best', best);
    await prefs!.setString('start', DateTime.now().toIso8601String());
    setState(() {});
  }

  Future<void> editReason() async {
    var text = prefs!.getString('reason') ?? '';
    final result = await showDialog<String>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Why I am doing this'),
        content: TextFormField(
          initialValue: text,
          maxLines: 3,
          autofocus: true,
          onChanged: (v) => text = v,
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(c, text), child: const Text('Save')),
        ],
      ),
    );
    if (result == null) return;
    await prefs!.setString('reason', result.trim());
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    if (prefs == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    final reason = prefs!.getString('reason') ?? '';
    final style = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Lust Control')),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text('$days', textAlign: TextAlign.center, style: style.displayLarge),
          const Text('days in control', textAlign: TextAlign.center),
          Text('Best: $best', textAlign: TextAlign.center),
          const SizedBox(height: 32),
          FilledButton(
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => UrgePage(reason: reason)),
            ),
            child: const Padding(
              padding: EdgeInsets.all(16),
              child: Text('I feel an urge'),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: ListTile(
              title: const Text('My reason'),
              subtitle: Text(reason.isEmpty ? 'Tap to write it' : reason),
              onTap: editReason,
            ),
          ),
          const SizedBox(height: 16),
          TextButton(onPressed: restart, child: const Text('I slipped')),
        ],
      ),
    );
  }
}

class UrgePage extends StatefulWidget {
  const UrgePage({super.key, required this.reason});
  final String reason;
  @override
  State<UrgePage> createState() => _UrgePageState();
}

class _UrgePageState extends State<UrgePage> {
  // Uses an end time, so the countdown stays right if you leave the app.
  final end = DateTime.now().add(const Duration(minutes: 10));
  late final Timer timer;

  @override
  void initState() {
    super.initState();
    timer = Timer.periodic(const Duration(seconds: 1), (_) => setState(() {}));
  }

  @override
  void dispose() {
    timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final diff = end.difference(DateTime.now()).inSeconds;
    final left = diff < 0 ? 0 : diff;
    final clock = '${left ~/ 60}:${(left % 60).toString().padLeft(2, '0')}';
    final style = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Wait it out')),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(clock, textAlign: TextAlign.center, style: style.displayLarge),
          Text(
            left > 0 ? 'Urges rise and pass. Wait 10 minutes.' : 'You waited it out. Well done.',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          if (widget.reason.isNotEmpty)
            Card(child: ListTile(title: const Text('My reason'), subtitle: Text(widget.reason))),
          const ListTile(leading: Icon(Icons.directions_walk), title: Text('Get up and go for a walk')),
          const ListTile(leading: Icon(Icons.air), title: Text('Take slow, deep breaths')),
          const ListTile(leading: Icon(Icons.phone), title: Text('Call or message a friend')),
          const ListTile(leading: Icon(Icons.phonelink_off), title: Text('Put the phone in another room')),
        ],
      ),
    );
  }
}
